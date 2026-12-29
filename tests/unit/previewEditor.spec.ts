import { IonButton, IonPopover } from '@ionic/vue'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import DodoProofreading from '@/components/inputs/DodoProofreading.vue'
import { proofreadingManager } from '@/services/proofreading/ProofreadingManager'
import { useProofreadingSettingsStore } from '@/store/proofreading-settings'
import type { ProofreadingRequest, ProofreadingResult } from '@/services/proofreading/types'
import { deferred } from './helpers/protocol-stream'
import DodoPreviewEditor from '@/components/protocol/DodoPreviewEditor.vue'
import { createPreviewDocument, editPreview, reconcilePreview, resolvePreviewConflict, resolvePreviewDifference, type PreviewDocument } from '@/utils/preview-document'

vi.mock('@/services/proofreading/ProofreadingManager', async () => {
  const { reactive } = await import('vue')
  return { proofreadingManager: {
    state: reactive({ status: 'ready' }), initialize: vi.fn().mockResolvedValue(undefined),
    dispose: vi.fn(), check: vi.fn(),
  } }
})
vi.mock('@/store/persistence', () => ({
  loadStoredValue: vi.fn().mockResolvedValue(null), saveStoredValue: vi.fn().mockResolvedValue(undefined),
}))
vi.mock('@/services/text-assist', async () => {
  const { ref } = await import('vue')
  return { textAssistService: {
    lexiconRevision: ref(0), userDictionary: { getWords: vi.fn().mockResolvedValue([]), addWord: vi.fn().mockResolvedValue(undefined) },
    recordRejection: vi.fn().mockResolvedValue(undefined),
  } }
})
vi.mock('@/plugins/input-suggestions', () => ({
  setInputSuggestionsOwner: vi.fn(), updateInputSuggestionsOwner: vi.fn(), clearInputSuggestionsOwner: vi.fn(),
}))
enableAutoUnmount(afterEach)
beforeEach(() => {
  setActivePinia(createPinia())
  vi.mocked(proofreadingManager.check).mockReset().mockImplementation(async request => ({ ...request, issues: [] }))
})
const findings = (request: ProofreadingRequest): ProofreadingResult => ({
  ...request, issues: request.segments.flatMap(segment => Array.from(segment.text.matchAll(/Patietn/g), match => ({
    start: segment.start + match.index!, end: segment.start + match.index! + match[0].length,
    original: match[0], replacements: ['Patient'], ruleId: 'GERMAN_SPELLER_RULE',
    kind: 'spelling' as const, action: 'suggest' as const, message: 'Schreibweise prüfen',
  }))),
})
const conflictDocument = () => reconcilePreview(editPreview(createPreviewDocument('Patient wach.'), 'Patient müde.'), 'Patient schläfrig.')
function mountEditor(document: PreviewDocument = conflictDocument(), mode: 'edit' | 'changes' = 'changes', live = false) {
  const wrapper = mount(DodoPreviewEditor, {
    props: { document, mode,
      onEdit: (text: string) => {
        if (live) void wrapper.setProps({ document: editPreview(wrapper.props('document'), text) })
      },
      onResolve: (id: string, choice: 'user' | 'generated') => {
        if (live) void wrapper.setProps({ document: resolvePreviewDifference(wrapper.props('document'), id, choice) })
      },
    }, attachTo: window.document.body,
    global: { stubs: { IonPopover: true, IonButton: true, DodoProofreading: true }, renderStubDefaultSlot: true },
  })
  return wrapper
}
function mountLiveEditor(initial = createPreviewDocument('Patient wach.')) {
  return mountEditor(initial, 'edit', true)
}

describe('editable preview', () => {
  test('preserves the input, selection, scroll and text across mode changes without editing', async () => {
    const wrapper = mountEditor(conflictDocument(), 'edit')
    const textarea = wrapper.get('textarea').element
    textarea.focus()
    textarea.setSelectionRange(8, 12)
    textarea.scrollTop = 42
    expect(wrapper.find('.text-mirror').exists()).toBe(false)
    await wrapper.setProps({ mode: 'changes' })
    expect(wrapper.get('textarea').element).toBe(textarea)
    expect(textarea.value).toBe(wrapper.props('document').text)
    expect(textarea.readOnly).toBe(true)
    expect(document.activeElement).not.toBe(textarea)
    expect([textarea.selectionStart, textarea.selectionEnd, textarea.scrollTop]).toEqual([8, 12, 42])
    await wrapper.get('[data-conflict-id]').trigger('click')
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    await wrapper.setProps({ mode: 'edit' })
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(false)
    expect(wrapper.find('[data-difference-id]').exists()).toBe(false)
    expect(textarea.readOnly).toBe(false)
    expect([textarea.selectionStart, textarea.selectionEnd, textarea.scrollTop]).toEqual([8, 12, 42])
    expect(wrapper.emitted('edit')).toBeUndefined()
  })

  test.each(['changes', 'locked'] as const)('rejects input events in %s mode', async mode => {
    const wrapper = mountEditor(createPreviewDocument('Original'), mode === 'changes' ? 'changes' : 'edit')
    if (mode === 'locked') await wrapper.setProps({ readonly: true })
    await wrapper.get('textarea').setValue('Unexpected input')
    expect(wrapper.emitted('edit')).toBeUndefined()
    expect(wrapper.findComponent(DodoProofreading).exists()).toBe(false)
  })

  test('edits multiline text directly without interpreting pasted markup', async () => {
    const wrapper = mountLiveEditor(createPreviewDocument('Generated'))
    const textarea = wrapper.get('textarea')
    expect(textarea.attributes('readonly')).toBeUndefined()
    await textarea.setValue('Edited\n<b>plain text</b>\n🙂')
    expect(wrapper.emitted('edit')?.at(-1)).toEqual(['Edited\n<b>plain text</b>\n🙂'])
    await wrapper.setProps({ mode: 'changes' })
    expect(wrapper.get('[data-difference-id]').text()).toBe('Edited\n<b>plain text</b>\n🙂')
    expect(wrapper.find('b').exists()).toBe(false)
  })

  test.each(['user', 'generated'] as const)('offers both alternatives and emits the %s choice', async choice => {
    const wrapper = mountEditor()
    await wrapper.get('[data-conflict-id]').trigger('click')
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    expect(wrapper.text()).toContain('müde')
    expect(wrapper.text()).toContain('schläfrig')
    const buttons = wrapper.findAllComponents(IonButton)
    expect(buttons.map(button => [button.text(), button.props('color')])).toEqual([
      ['Eigener Text', 'success'], ['Neuer Text', 'danger'],
    ])
    await buttons[choice === 'user' ? 0 : 1].trigger('click')
    expect(wrapper.emitted('resolve')).toEqual([[wrapper.props('document').conflicts[0].id, choice]])
  })

  test('supports keyboard activation and deletion markers without adding text', async () => {
    const document = reconcilePreview(editPreview(createPreviewDocument('A B C'), 'A X C'), 'A C')
    const wrapper = mountEditor(document)
    const marker = wrapper.get('.deletion')
    expect(marker.attributes('data-change-type')).toBe('conflict')
    expect(marker.attributes('tabindex')).toBe('0')
    expect(wrapper.get('textarea').element.value).toBe('A C')
    await marker.trigger('keydown', { key: 'Enter' })
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    expect(wrapper.findAllComponents(IonButton).map(button => button.text())).toEqual(['Eigener Text', 'Neuer Text'])
    expect(resolvePreviewConflict(document, document.conflicts[0].id, 'user').text).toBe('A X C')
  })

  test('commits IME composition once complete', async () => {
    const wrapper = mountEditor(createPreviewDocument(''), 'edit')
    const textarea = wrapper.get('textarea')
    await textarea.trigger('compositionstart')
    textarea.element.value = 'ä'
    await textarea.trigger('input', { isComposing: true })
    expect(wrapper.emitted('edit')).toBeUndefined()
    await textarea.trigger('compositionend')
    expect(wrapper.emitted('edit')).toEqual([['ä']])
    expect(wrapper.emitted('composition-change')).toEqual([[true], [false]])
  })

  test('keeps the caret anchored when generated text is inserted before it', async () => {
    const wrapper = mountEditor(createPreviewDocument('Patient wach.'))
    wrapper.get('textarea').element.setSelectionRange(8, 8)
    await wrapper.setProps({ document: createPreviewDocument('Heute: Patient wach.') })
    await flushPromises()
    expect(wrapper.get('textarea').element.selectionStart).toBe(15)
  })

  test('does not allow conflict resolution during transmission', async () => {
    const wrapper = mountEditor()
    await wrapper.get('[data-conflict-id]').trigger('click')
    await wrapper.setProps({ readonly: true })
    expect(wrapper.get('textarea').attributes('readonly')).toBeDefined()
    await wrapper.get('[data-conflict-id]').trigger('click')
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(false)
  })

  test('updates replacement markings on each input and offers only restoration', async () => {
    const wrapper = mountLiveEditor()
    const textarea = wrapper.get('textarea')
    expect(wrapper.find('[data-difference-id]').exists()).toBe(false)
    for (const word of ['w', 'wa', 'wach', 'wache', 'wacher']) {
      textarea.element.value = `Patient ${word}.`
      textarea.element.setSelectionRange(8 + word.length, 8 + word.length)
      textarea.element.scrollTop = 20
      await textarea.trigger('input')
      expect(textarea.element.selectionStart).toBe(8 + word.length)
      expect(textarea.element.scrollTop).toBe(20)
      expect(wrapper.find('[data-difference-id]').exists()).toBe(false)
      await wrapper.setProps({ mode: 'changes' })
      expect(wrapper.find('[data-difference-id]').exists()).toBe(word !== 'wach')
      if (word !== 'wach') expect(wrapper.get('[data-difference-id]').text()).toBe(word)
      await wrapper.setProps({ mode: 'edit' })
    }
    await wrapper.setProps({ mode: 'changes' })
    await wrapper.get('[data-difference-id]').trigger('keydown', { key: 'Enter' })
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    expect(wrapper.findAll('.alternative').map(item => item.text())).toEqual(['wacher', 'wach'])
    expect(wrapper.get('[data-difference-id]').attributes('data-change-type')).toBe('replacement')
    const buttons = wrapper.findAllComponents(IonButton)
    expect(buttons.map(button => [button.text(), button.props('color')])).toEqual([
      ['Generierten Text wiederherstellen', 'success'],
    ])
    await buttons[0].trigger('click')
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(false)
    expect(textarea.element.value).toBe('Patient wach.')
    expect(wrapper.find('[data-difference-id]').exists()).toBe(false)
  })

  test('marks manual deletions and restores them without inserting marker text', async () => {
    const wrapper = mountLiveEditor()
    await wrapper.get('textarea').setValue('Patient .')
    await wrapper.setProps({ mode: 'changes' })
    const marker = wrapper.get('.deletion')
    expect(marker.text()).toBe('')
    expect(marker.attributes('data-change-type')).toBe('deletion')
    await marker.trigger('keydown', { key: ' ' })
    expect(wrapper.findAll('.alternative').map(item => item.text())).toEqual(['wach'])
    const buttons = wrapper.findAllComponents(IonButton)
    expect(buttons.map(button => [button.text(), button.props('color')])).toEqual([
      ['Gelöschtes wiederherstellen', 'success'],
    ])
    await buttons[0].trigger('click')
    expect(wrapper.get('textarea').element.value).toBe('Patient wach.')
    expect(wrapper.find('.deletion').exists()).toBe(false)
  })

  test('offers only removal for inserted text and preserves a neighboring replacement', async () => {
    const wrapper = mountLiveEditor(createPreviewDocument('orientiert. '))
    await wrapper.get('textarea').setValue('desorientiert. added.')
    await wrapper.setProps({ mode: 'changes' })
    expect(wrapper.findAll('[data-difference-id]').map(marker => marker.attributes('data-change-type'))).toEqual([
      'replacement', 'insertion',
    ])
    await wrapper.get('[data-change-type="insertion"]').trigger('keydown', { key: 'Enter' })
    expect(wrapper.findAll('.alternative').map(item => item.text())).toEqual(['added.'])
    const buttons = wrapper.findAllComponents(IonButton)
    expect(buttons.map(button => [button.text(), button.props('color')])).toEqual([
      ['Eingefügtes entfernen', 'danger'],
    ])
    await buttons[0].trigger('click')
    expect(wrapper.get('textarea').element.value).toBe('desorientiert. ')
    expect(wrapper.find('[data-change-type="insertion"]').exists()).toBe(false)
    expect(wrapper.get('[data-change-type="replacement"]').text()).toBe('desorientiert')
  })

  test('shows both conflict choices when the retained user alternative is empty', async () => {
    const document = reconcilePreview(editPreview(createPreviewDocument('A B C'), 'A C'), 'A X C')
    const wrapper = mountEditor(document)
    await wrapper.get('[data-change-type="conflict"]').trigger('click')
    expect(wrapper.findAll('.alternative').map(item => item.text())).toEqual(['(Text entfernen)', 'X'])
    expect(wrapper.findAllComponents(IonButton).map(button => button.text())).toEqual(['Eigener Text', 'Neuer Text'])
  })

  test('waits for IME commit before showing the updated difference', async () => {
    const wrapper = mountLiveEditor(createPreviewDocument(''))
    const textarea = wrapper.get('textarea')
    await textarea.trigger('compositionstart')
    textarea.element.value = 'ä'
    await textarea.trigger('input', { isComposing: true })
    expect(wrapper.find('[data-difference-id]').exists()).toBe(false)
    await textarea.trigger('compositionend')
    await wrapper.setProps({ mode: 'changes' })
    expect(wrapper.get('[data-difference-id]').text()).toBe('ä')
  })

  test('closes stale alternatives when a document changes without changing its displayed text', async () => {
    const wrapper = mountEditor(editPreview(createPreviewDocument('Patient wach.'), 'Patient müde.'))
    await wrapper.get('[data-difference-id]').trigger('click')
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    await wrapper.setProps({ document: editPreview(createPreviewDocument('Patient fit.'), 'Patient müde.') })
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(false)
    await wrapper.setProps({ readonly: true })
    expect(wrapper.get('[data-difference-id]').attributes('tabindex')).toBe('-1')
    await wrapper.get('[data-difference-id]').trigger('click')
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(false)
  })
})

describe('preview proofreading', () => {
  async function editable(text = 'Patietn') {
    vi.mocked(proofreadingManager.check).mockImplementation(async request => findings(request))
    const wrapper = mountLiveEditor(createPreviewDocument(text))
    await flushPromises()
    wrapper.get('textarea').element.focus()
    await flushPromises()
    return wrapper
  }

  test('offers corrections without rewriting prefilled text and records accepted corrections as differences', async () => {
    const wrapper = await editable()
    const proof = wrapper.getComponent(DodoProofreading)
    expect(proof.props('active')).toBe(true)
    expect(wrapper.emitted('edit')).toBeUndefined()
    const issue = proof.props('issues')[0]
    expect(issue.original).toBe('Patietn')
    proof.vm.$emit('replace', issue, 'Patient')
    await flushPromises()
    expect(wrapper.get('textarea').element.value).toBe('Patient')
    expect(wrapper.props('document').text).toBe('Patient')
    expect(wrapper.find('[data-difference-id]').exists()).toBe(false)
    await wrapper.setProps({ mode: 'changes' })
    expect(wrapper.get('[data-difference-id]').text()).toBe('Patient')
  })

  test.each(['keyboard', 'backspace', 'noncancelable-backspace'] as const)('automatically corrects typed text and supports %s undo', async undo => {
    const wrapper = await editable()
    const textarea = wrapper.get('textarea')
    textarea.element.setSelectionRange(7, 7)
    await textarea.trigger('beforeinput', { inputType: 'insertText', data: ' ' })
    textarea.element.value = 'Patietn '
    await textarea.trigger('input', { inputType: 'insertText', data: ' ' })
    await flushPromises()
    expect(textarea.element.value).toBe('Patient ')
    if (undo === 'keyboard') await textarea.trigger('keydown', { key: 'z', ctrlKey: true })
    else {
      textarea.element.dispatchEvent(new InputEvent('beforeinput', { inputType: 'deleteContentBackward', cancelable: undo === 'backspace', bubbles: true }))
      if (undo === 'noncancelable-backspace') {
        textarea.element.value = 'Patient'
        await textarea.trigger('input', { inputType: 'deleteContentBackward' })
      }
    }
    await flushPromises()
    expect(textarea.element.value).toBe(undo === 'keyboard' ? 'Patietn ' : 'Patietn')
    expect(wrapper.props('document').text).toBe(textarea.element.value)
  })

  test.each(['mode', 'lock', 'system'] as const)('ignores a pending automatic correction after changing %s', async action => {
    const wrapper = await editable()
    const result = deferred<ProofreadingResult>()
    vi.mocked(proofreadingManager.check).mockReturnValueOnce(result.promise)
    const textarea = wrapper.get('textarea')
    await textarea.trigger('beforeinput', { inputType: 'insertText', data: ' ' })
    textarea.element.value = 'Patietn '
    await textarea.trigger('input', { inputType: 'insertText', data: ' ' })
    const request = vi.mocked(proofreadingManager.check).mock.calls.at(-1)![0]
    if (action === 'mode') await wrapper.setProps({ mode: 'changes' })
    if (action === 'lock') await wrapper.setProps({ readonly: true })
    if (action === 'system') await useProofreadingSettingsStore().setMode('system')
    result.resolve(findings(request))
    await flushPromises()
    expect(textarea.element.value).toBe('Patietn ')
    expect(wrapper.props('document').text).toBe('Patietn ')
    expect(wrapper.emitted('edit')).toEqual([['Patietn ']])
  })

  test('honors system correction settings and disables correction in the changes view', async () => {
    const wrapper = await editable()
    const textarea = wrapper.get('textarea')
    expect(textarea.attributes()).toMatchObject({ spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off' })
    await useProofreadingSettingsStore().setMode('system')
    await flushPromises()
    expect(textarea.attributes()).toMatchObject({ spellcheck: 'true', autocorrect: 'on', autocapitalize: 'sentences' })
    expect(wrapper.getComponent(DodoProofreading).props('active')).toBe(false)
    await wrapper.setProps({ mode: 'changes' })
    expect(textarea.attributes()).toMatchObject({ spellcheck: 'false', autocorrect: 'off' })
    await wrapper.setProps({ mode: 'edit', readonly: true })
    expect(textarea.attributes()).toMatchObject({ spellcheck: 'false', autocorrect: 'off' })
  })

  test('does not correct during composition and checks the committed text', async () => {
    const wrapper = await editable('')
    const textarea = wrapper.get('textarea')
    vi.mocked(proofreadingManager.check).mockClear()
    await textarea.trigger('compositionstart')
    textarea.element.value = 'Patietn'
    await textarea.trigger('input', { isComposing: true, inputType: 'insertCompositionText' })
    expect(proofreadingManager.check).not.toHaveBeenCalled()
    expect(wrapper.emitted('edit')).toBeUndefined()
    await textarea.trigger('compositionend', { data: 'Patietn' })
    await flushPromises()
    expect(wrapper.props('document').text).toBe('Patietn')
    expect(wrapper.getComponent(DodoProofreading).props('issues')).toHaveLength(1)
  })
})
