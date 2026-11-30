import { createPinia, setActivePinia } from 'pinia'
import { IonButton, IonInput, IonItem, IonModal, IonReorder, IonReorderGroup, IonSelect, IonSelectOption, IonTextarea } from '@ionic/vue'
import { alertController } from '@ionic/core'
import * as Ionic from '@ionic/vue'
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import DodoTemplateSettingsModal from '@/components/text-assist/DodoTemplateSettingsModal.vue'
import DodoTemplateTree from '@/components/text-assist/DodoTemplateTree.vue'
import { useTemplateSettingsStore } from '@/store/template-settings'
import { saveStoredValue } from '@/store/persistence'
import { templateRows, templatesForContext, type TemplateNode } from '@/services/text-assist/templates'

vi.mock('@/store/persistence', () => ({ loadStoredValue: vi.fn(), saveStoredValue: vi.fn() }))
vi.mock('@ionic/core', async original => ({ ...await original<typeof import('@ionic/core')>(), alertController: { create: vi.fn() } }))
beforeEach(() => { setActivePinia(createPinia()); vi.resetAllMocks() })
const ionicStubs = Object.fromEntries(Object.keys(Ionic).filter(name => name.startsWith('Ion')).map(name => [name, true]))
const mountEditor = () => mount(DodoTemplateSettingsModal, {
  props: { isOpen: true }, global: { renderStubDefaultSlot: true, stubs: ionicStubs },
})
type Editor = ReturnType<typeof mountEditor>
const button = (w: Editor, label: string) => w.findAllComponents(IonButton).find(item => (item.attributes('aria-label') ?? item.text()) === label)!
const open = (w: Editor, field = 'situation') => w.get(`[data-template-field="${field}"]`).getComponent(IonItem).trigger('click')
const name = async (w: Editor, value: string) => {
  w.getComponent(IonInput).vm.$emit('update:modelValue', value)
  await w.vm.$nextTick()
}
const text = async (w: Editor, value: string) => {
  w.findAllComponents(IonTextarea)[0].vm.$emit('update:modelValue', value)
  await w.vm.$nextTick()
}
const select = async (w: Editor, label: string, value: string) => {
  const item = w.findAllComponents(IonSelect).find(item => item.props('label') === label)!
  item.vm.$emit(label === 'Übergeordnete Kategorie' ? 'update:modelValue' : 'ionChange', label === 'Übergeordnete Kategorie' ? value : { detail: { value } })
  await w.vm.$nextTick()
}
const save = async (w: Editor) => { await button(w, 'Speichern').trigger('click'); await flushPromises() }
const edit = (w: Editor, id: string) => w.get(`[data-template-row="${id}"]`).getComponent(IonItem).trigger('click')
const confirmation = (role = 'confirm') => {
  const alert = { present: vi.fn(), onDidDismiss: vi.fn().mockResolvedValue({ role }) }
  vi.mocked(alertController.create).mockResolvedValue(alert as unknown as HTMLIonAlertElement)
  return alert
}
const ids = () => templateRows(useTemplateSettingsStore().config.fields['treatment.tasks']).map(row => row.node.id)

describe('template settings editor', () => {
  test('starts collapsed, expands independently and opens editing from the row', async () => {
    const settings = useTemplateSettingsStore()
    settings.config.fields['treatment.tasks'].push({ kind: 'category', id: 'other', label: 'Weitere', children: [] })
    const w = mountEditor()
    expect(w.findAll('[data-template-field]')).toHaveLength(5)
    await open(w, 'treatment.tasks')
    expect(w.find('[data-template-row="hospital"]').exists()).toBe(false)
    expect(w.findComponent(IonInput).exists()).toBe(false)
    expect(w.findAllComponents(IonButton).some(item => item.attributes('aria-label') === 'Bearbeiten')).toBe(false)
    await w.get('[aria-label="Ergebnis aufklappen"]').trigger('click')
    await w.get('[aria-label="Weitere aufklappen"]').trigger('click')
    expect(w.get('[aria-label="Ergebnis zuklappen"]').attributes('aria-expanded')).toBe('true')
    expect(w.get('[aria-label="Weitere zuklappen"]').attributes('aria-expanded')).toBe('true')
    expect(w.findComponent(IonInput).exists()).toBe(false)
    await edit(w, 'result')
    expect(w.getComponent(IonInput).props('modelValue')).toBe('Ergebnis')
    expect(w.findAllComponents(IonSelectOption).map(item => item.props('value'))).toEqual(['', 'other'])
  })

  test('cancels isolated edits and new entries without saving, including dismissal', async () => {
    const w = mountEditor()
    await open(w, 'treatment.tasks')
    await edit(w, 'result')
    await name(w, 'Discard')
    await button(w, 'Abbrechen').trigger('click')
    expect(useTemplateSettingsStore().config.fields['treatment.tasks'][0].label).toBe('Ergebnis')
    await button(w, 'Kategorie hinzufügen').trigger('click')
    await name(w, 'Canceled new')
    w.findAllComponents(IonModal)[1].vm.$emit('didDismiss', { stopPropagation: vi.fn() })
    await w.vm.$nextTick()
    expect(w.findComponent(IonInput).exists()).toBe(false)
    expect(ids()).toEqual(['result', 'remain', 'hospital'])
    expect(saveStoredValue).not.toHaveBeenCalled()
    await button(w, 'Zurück').trigger('click')
    await open(w, 'treatment.tasks')
    expect(w.find('[aria-label="Ergebnis aufklappen"]').exists()).toBe(true)
  })

  test('creates nested entries with immediate persistence and normalized suggestions', async () => {
    useTemplateSettingsStore().config.fields.situation = []
    const w = mountEditor()
    await open(w)
    await button(w, 'Kategorie hinzufügen').trigger('click')
    expect(button(w, 'Speichern').props('disabled')).toBe(true)
    await name(w, 'Outer')
    await save(w)
    expect(useTemplateSettingsStore().config.fields.situation).toMatchObject([{ label: 'Outer' }])
    await w.get('[aria-label="Outer aufklappen"]').trigger('click')
    await w.get('[data-template-add="category"]').trigger('click')
    await name(w, 'Inner')
    await save(w)
    await w.get('[aria-label="Inner aufklappen"]').trigger('click')
    const inner = w.findAllComponents(IonItem).find(item => item.text() === 'Inner')!
    await inner.get('[data-template-add="template"]').trigger('click')
    await name(w, 'Custom')
    await text(w, ' Befund:\n')
    await select(w, 'Anschließende Vorschläge', 'words')
    expect(button(w, 'Speichern').props('disabled')).toBe(true)
    w.findAllComponents(IonTextarea)[1].vm.$emit('ionInput', { detail: { value: ' wach\nWach\n\nansprechbar' } })
    await w.vm.$nextTick()
    await save(w)
    expect(useTemplateSettingsStore().config.fields.situation).toMatchObject([
      { label: 'Outer', children: [{ label: 'Inner', children: [
        { label: 'Custom', text: ' Befund:\n', followUp: { kind: 'words', words: ['wach', 'ansprechbar'] } },
      ] }] },
    ])
    expect(w.findComponent(IonInput).exists()).toBe(false)
    expect(saveStoredValue).toHaveBeenCalledTimes(3)
  })

  test('saves parent and suggestion edits only on Save and confirms deletion with child promotion', async () => {
    const w = mountEditor()
    await open(w, 'treatment.tasks')
    await w.get('[aria-label="Ergebnis aufklappen"]').trigger('click')
    await edit(w, 'hospital')
    await select(w, 'Anschließende Vorschläge', 'none')
    await select(w, 'Übergeordnete Kategorie', '')
    expect(ids()).toEqual(['result', 'remain', 'hospital'])
    await save(w)
    expect(ids()).toEqual(['result', 'remain', 'hospital'])
    expect(useTemplateSettingsStore().config.fields['treatment.tasks'][1]).not.toHaveProperty('followUp')
    await edit(w, 'hospital')
    await select(w, 'Anschließende Vorschläge', 'locations')
    await save(w)
    expect(useTemplateSettingsStore().config.fields['treatment.tasks'][1]).toHaveProperty('followUp', 'locations')
    await edit(w, 'result')
    const alert = confirmation('cancel')
    await button(w, 'Ergebnis entfernen').trigger('click')
    await flushPromises()
    expect(ids()).toContain('result')
    alert.onDidDismiss.mockResolvedValue({ role: 'confirm' })
    await button(w, 'Ergebnis entfernen').trigger('click')
    await flushPromises()
    expect(alertController.create).toHaveBeenLastCalledWith(expect.objectContaining({ message: expect.stringContaining('Untereinträge') }))
    expect(ids()).toEqual(['remain', 'hospital'])
    expect(w.findComponent(IonInput).exists()).toBe(false)
  })

  test('retains failed-save inputs and disables conflicting actions while saving', async () => {
    useTemplateSettingsStore().config.fields.situation = []
    const w = mountEditor()
    await open(w)
    await button(w, 'Vorlage hinzufügen').trigger('click')
    await name(w, 'Kept')
    await text(w, 'Kept text')
    vi.mocked(saveStoredValue).mockRejectedValueOnce(new Error('disk'))
    await save(w)
    expect(w.text()).toContain('nicht gespeichert')
    expect(w.getComponent(IonInput).props('modelValue')).toBe('Kept')
    expect(useTemplateSettingsStore().config.fields.situation).toEqual([])
    let finish!: () => void
    vi.mocked(saveStoredValue).mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve }))
    await button(w, 'Speichern').trigger('click')
    expect(button(w, 'Abbrechen').props('disabled')).toBe(true)
    expect(w.findAllComponents(IonModal).every(modal => modal.props('canDismiss') === false)).toBe(true)
    finish()
    await flushPromises()
    expect(useTemplateSettingsStore().config.fields.situation).toMatchObject([{ label: 'Kept' }])
  })

  test('persists sibling reorders by ID and leaves the saved order intact on failure', async () => {
    const settings = useTemplateSettingsStore()
    settings.config.fields['treatment.tasks'].push({ kind: 'category', id: 'other', label: 'Weitere', children: [] })
    const w = mountEditor()
    await open(w, 'treatment.tasks')
    const tree = w.getComponent(DodoTemplateTree)
    tree.vm.$emit('reorder', 'result', 'other')
    await flushPromises()
    expect(ids()).toEqual(['other', 'result', 'remain', 'hospital'])
    tree.vm.$emit('reorder', 'hospital', 'remain')
    await flushPromises()
    expect(ids()).toEqual(['other', 'result', 'hospital', 'remain'])
    vi.mocked(saveStoredValue).mockRejectedValueOnce(new Error('disk'))
    tree.vm.$emit('reorder', 'result', 'other')
    await flushPromises()
    expect(ids()).toEqual(['other', 'result', 'hospital', 'remain'])
    expect(w.text()).toContain('nicht gespeichert')
    tree.vm.$emit('reorder', 'result', 'hospital')
    await flushPromises()
    expect(ids()).toEqual(['other', 'result', 'hospital', 'remain'])
  })

  test('confirms reset, persists immediately, and preserves saved entries on failure', async () => {
    const settings = useTemplateSettingsStore()
    settings.config.fields['treatment.tasks'] = []
    const w = mountEditor()
    await open(w, 'treatment.tasks')
    const alert = confirmation('cancel')
    await button(w, 'Standard wiederherstellen').trigger('click')
    await flushPromises()
    expect(saveStoredValue).not.toHaveBeenCalled()
    alert.onDidDismiss.mockResolvedValue({ role: 'confirm' })
    vi.mocked(saveStoredValue).mockRejectedValueOnce(new Error('disk'))
    await button(w, 'Standard wiederherstellen').trigger('click')
    await flushPromises()
    expect(settings.config.fields['treatment.tasks']).toEqual([])
    expect(w.text()).toContain('nicht gespeichert')
    await button(w, 'Standard wiederherstellen').trigger('click')
    await flushPromises()
    expect(ids()).toEqual(['result', 'remain', 'hospital'])
    expect(settings.config.fields.situation).toEqual(templatesForContext('situation'))
  })
})

describe('recursive reorder groups', () => {
  const nodes: TemplateNode[] = [
    { kind: 'category', id: 'outer', label: 'Outer', children: [
      { kind: 'category', id: 'inner', label: 'Inner', children: [{ kind: 'template', id: 'leaf', label: 'Leaf', text: 'Leaf' }] },
      { kind: 'template', id: 'sibling', label: 'Sibling', text: 'Sibling' },
    ] },
    { kind: 'category', id: 'other', label: 'Other', children: [] },
  ]
  test.each(['mousedown', 'touchstart'])('hides only the dragged subtree synchronously on %s', async eventName => {
    const w = mount(DodoTemplateTree, {
      props: { nodes, expanded: new Set(['outer', 'inner']), disabled: false, dragging: false },
      global: { renderStubDefaultSlot: true, stubs: { ...ionicStubs, IonReorderGroup: { template: '<ion-reorder-group><slot /></ion-reorder-group>' }, IonReorder: { template: '<ion-reorder />' } } },
    })
    const content = w.get('#template-children-inner').element as HTMLElement
    const handle = w.get('[data-template-row="inner"] ion-reorder').element
    handle.dispatchEvent(new Event(eventName, { bubbles: true }))
    expect(content.hidden).toBe(true)
    expect((w.get('#template-children-outer').element as HTMLElement).hidden).toBe(false)
    expect(w.emitted('collapse')).toEqual([['inner']])
    expect(w.emitted('edit')).toBeUndefined()
  })
  test('keeps grip ancestors enabled during dragging while blocking row editing', async () => {
    const w = mount(DodoTemplateTree, {
      props: { nodes, expanded: new Set(['outer']), disabled: false, dragging: true },
      global: { renderStubDefaultSlot: true, stubs: ionicStubs },
    })
    expect(w.findAllComponents(IonItem).every(item => item.props('disabled') === false)).toBe(true)
    await w.getComponent(IonItem).trigger('click')
    expect(w.emitted('edit')).toBeUndefined()
    await w.setProps({ dragging: false })
    await w.getComponent(IonItem).trigger('click')
    expect(w.emitted('edit')).toEqual([['outer']])
    await w.setProps({ disabled: true })
    expect(w.findAllComponents(IonItem).every(item => item.props('disabled') === true)).toBe(true)
  })
  test('translates nested sibling indices to IDs and handles no-op drops', async () => {
    const w = mount(DodoTemplateTree, {
      props: { nodes, expanded: new Set(['outer', 'inner']), disabled: false, dragging: false },
      global: { renderStubDefaultSlot: true, stubs: ionicStubs },
    })
    expect(w.findAllComponents(IonReorder)).toHaveLength(4) // Two root and two child siblings; the sole leaf has no grip.
    expect(w.findAllComponents(IonReorderGroup).find(item => item.attributes('data-template-parent') === 'inner')!.props('disabled')).toBe(true)
    const complete = vi.fn()
    const group = w.findAllComponents(IonReorderGroup).find(item => item.attributes('data-template-parent') === 'outer')!
    group.vm.$emit('ionReorderEnd', { detail: { from: 0, to: 1, complete }, stopPropagation: vi.fn() })
    expect(w.emitted('reorder')).toEqual([['inner', 'sibling']])
    expect(complete).toHaveBeenCalledWith(false)
    group.vm.$emit('ionReorderEnd', { detail: { from: 0, to: 0, complete }, stopPropagation: vi.fn() })
    expect(w.emitted('reorder')).toHaveLength(1)
  })
})
