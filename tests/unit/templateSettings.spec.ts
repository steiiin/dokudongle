import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { loadStoredValue, saveStoredValue } from '@/store/persistence'
import { hydrateTemplateSettings, TEMPLATE_SETTINGS_KEY, useTemplateSettingsStore } from '@/store/template-settings'
import {
  cloneTemplates, moveTemplateNode, removeTemplateNode, reorderTemplateNodes, templateParentOptions,
  templateRows, validTemplates, visibleTemplates, type TemplateNode, type TextTemplate,
} from '@/services/text-assist/templates'

vi.mock('@/store/persistence', () => ({ loadStoredValue: vi.fn(), saveStoredValue: vi.fn() }))
beforeEach(() => { setActivePinia(createPinia()); vi.resetAllMocks() })
const leaf = (id: string): TextTemplate => ({ kind: 'template', id, label: id, text: ` ${id}\n ` })
const tree = (): TemplateNode[] => [
  { kind: 'category', id: 'a', label: 'A', children: [
    { kind: 'category', id: 'b', label: 'B', children: [leaf('c')] }, leaf('d'),
  ] },
  { kind: 'category', id: 'e', label: 'E', children: [] }, leaf('f'),
]
const ids = (nodes: readonly TemplateNode[]) => templateRows(nodes).map(row => row.node.id)

describe('template tree editing', () => {
  test('reorders sibling subtrees, without changing parent or mutating the source', () => {
    const original = tree()
    expect(ids(reorderTemplateNodes(original, 0, 4))).toEqual(['e', 'a', 'b', 'c', 'd', 'f'])
    expect(ids(reorderTemplateNodes(original, 1, 3))).toEqual(['a', 'd', 'b', 'c', 'e', 'f'])
    expect(reorderTemplateNodes(original, 1, 4)).toEqual(original)
    expect(ids(original)).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
  })
  test('moves subtrees between parents and root and prevents cycles', () => {
    expect(templateParentOptions(tree(), 'a').map(row => row.node.id)).toEqual(['e'])
    expect(moveTemplateNode(tree(), 'a', 'b')).toEqual(tree())
    expect(moveTemplateNode(tree(), 'a', 'a')).toEqual(tree())
    expect(moveTemplateNode(tree(), 'a', 'missing')).toEqual(tree())
    const moved = moveTemplateNode(tree(), 'b', 'e')
    expect(ids(moved)).toEqual(['a', 'd', 'e', 'b', 'c', 'f'])
    expect(templateRows(moved).find(row => row.node.id === 'c')?.depth).toBe(2)
    expect(ids(moveTemplateNode(moved, 'b', null))).toEqual(['a', 'd', 'e', 'f', 'b', 'c'])
  })
  test('promotes children on category deletion and hides recursively empty categories', () => {
    expect(ids(removeTemplateNode(tree(), 'a'))).toEqual(['b', 'c', 'd', 'e', 'f'])
    expect(ids(removeTemplateNode(tree(), 'b'))).toEqual(['a', 'c', 'd', 'e', 'f'])
    expect(ids(visibleTemplates(tree()))).toEqual(['a', 'b', 'c', 'd', 'f'])
    const empty = removeTemplateNode(removeTemplateNode(tree(), 'c'), 'd')
    expect(ids(visibleTemplates(empty))).toEqual(['f'])
  })
  test('rejects incomplete values, duplicate IDs and cyclic trees', () => {
    expect(validTemplates([])).toBe(true)
    expect(validTemplates([leaf('x'), leaf('x')])).toBe(false)
    expect(validTemplates([{ ...leaf('x'), label: ' ' }])).toBe(false)
    expect(validTemplates([{ ...leaf('x'), text: ' ' }])).toBe(false)
    expect(validTemplates([{ ...leaf('x'), followUp: { kind: 'words', words: [' '] } }])).toBe(false)
    const cycle: TemplateNode = { kind: 'category', id: 'cycle', label: 'Cycle', children: [] }
    cycle.children = [cycle]
    expect(validTemplates([cycle])).toBe(false)
  })
})

describe('persistent template settings', () => {
  test('defaults missing or invalid fields individually and preserves intentional emptiness', () => {
    const config = hydrateTemplateSettings({ version: 1, fields: { situation: [leaf('s')], 'treatment.tasks': [] } })
    expect(config.fields.situation).toEqual([leaf('s')])
    expect(config.fields['treatment.tasks']).toEqual([])
    expect(config.fields['abcde.bleeding']).toEqual([])
    expect(hydrateTemplateSettings({ version: 1, fields: { 'treatment.tasks': [{}] } }).fields['treatment.tasks']).toHaveLength(1)
    expect(hydrateTemplateSettings({ version: 99 }).fields['treatment.tasks']).toHaveLength(1)
  })
  test('persists normalized words and labels while preserving template whitespace across reload', async () => {
    const store = useTemplateSettingsStore()
    await store.saveField('situation', [{ ...leaf('s'), label: ' Name ', followUp: { kind: 'words', words: ['  Alpha ', '', 'alpha', 'Beta Phrase'] } }])
    const saved = vi.mocked(saveStoredValue).mock.calls[0][1]
    expect(saveStoredValue).toHaveBeenCalledWith(TEMPLATE_SETTINGS_KEY, saved)
    vi.mocked(loadStoredValue).mockResolvedValue(saved)
    setActivePinia(createPinia())
    await useTemplateSettingsStore().hydrate()
    expect(useTemplateSettingsStore().config.fields.situation).toMatchObject([
      { label: 'Name', text: ' s\n ', followUp: { words: ['Alpha', 'Beta Phrase'] } },
    ])
  })
  test('publishes only after successful save, retains old state on failure, and permits retry', async () => {
    const store = useTemplateSettingsStore()
    let finish!: () => void
    const original = cloneTemplates(store.config.fields.situation)
    vi.mocked(saveStoredValue).mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve }))
    const pending = store.saveField('situation', tree())
    expect(store.saving).toBe(true)
    expect(store.config.fields.situation).toEqual(original)
    await expect(store.saveField('situation', [])).rejects.toThrow('bereits')
    finish()
    await pending
    expect(store.config.fields.situation).toEqual(tree())
    vi.mocked(saveStoredValue).mockRejectedValueOnce(new Error('disk'))
    await expect(store.saveField('situation', [])).rejects.toThrow('disk')
    expect(store.config.fields.situation).toEqual(tree())
    expect(store.saving).toBe(false)
    await store.saveField('situation', [])
    expect(store.config.fields.situation).toEqual([])
  })
  test('rejects invalid drafts before storage and does not share defaults or saved references', async () => {
    const store = useTemplateSettingsStore()
    await expect(store.saveField('situation', [{ ...leaf('x'), text: '' }])).rejects.toThrow('ausfüllen')
    expect(saveStoredValue).not.toHaveBeenCalled()
    const draft = cloneTemplates(store.config.fields['treatment.tasks'])
    draft[0].label = 'Edited'
    expect(store.config.fields['treatment.tasks'][0].label).toBe('Ergebnis')
    await store.saveField('situation', draft)
    draft[0].label = 'Later'
    expect(store.config.fields.situation[0].label).toBe('Edited')
  })
})
