import { createPinia, setActivePinia } from 'pinia'
import { useTemplateSettingsStore } from '@/store/template-settings'
import { IonButton, IonModal, toastController } from '@ionic/vue'
import { flushPromises, shallowMount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { textAssistService } from '@/services/text-assist'
import DodoUserDictionaryModal from '@/components/text-assist/DodoUserDictionaryModal.vue'
import DodoTemplatePopover from '@/components/text-assist/DodoTemplatePopover.vue'
import { templatesForContext, type TemplateCategory } from '@/services/text-assist/templates'
import DodoHint from '@/components/ui/DodoHint.vue'
import DodoInputTextArea from '@/components/inputs/DodoInputTextArea.vue'
import DodoProofreading from '@/components/inputs/DodoProofreading.vue'
import { proofreadingManager } from '@/services/proofreading/ProofreadingManager'
import DodoTextAreaBlocks from '@/components/protocol/DodoTextAreaBlocks.vue'
import { TextAreaBlock } from '@/types/blocks/text-area-block'
import DodoTextSuggestionPanel from '@/components/text-assist/DodoTextSuggestionPanel.vue'
import DodoQuickieTemplate from '@/components/quickies/DodoQuickieTemplate.vue'
import { QU_SIT_Verlegung } from '@/data/quickies'
import { setInputSuggestionsDisabled, setInputSuggestionsOwner, clearInputSuggestionsOwner } from '@/plugins/input-suggestions'
import { EnhanceableText } from '@/types/protocol/input'

vi.mock('@/services/proofreading/ProofreadingManager', async () => {
  const { reactive } = await import('vue')
  return { proofreadingManager: {
    state: reactive({ status: 'ready', error: '' }), initialize: vi.fn().mockResolvedValue(undefined), dispose: vi.fn(),
    check: vi.fn(async request => ({ ...request, issues: request.segments.flatMap((segment: { text: string; start: number }) =>
      Array.from(segment.text.matchAll(/Patietn|Krankehaus|DokuDongel/g), match => ({
        start: segment.start + match.index!, end: segment.start + match.index! + match[0].length,
        original: match[0], replacements: match[0] === 'Patietn' ? ['Patient'] : match[0] === 'Krankehaus' ? ['Krankenhaus', 'Kranke Haus'] : [],
        ruleId: 'GERMAN_SPELLER_RULE', kind: 'spelling', message: 'Schreibweise prüfen', action: 'suggest',
      }))) })),
  } }
})

vi.mock('@/plugins/input-suggestions', () => ({
  setInputSuggestionsDisabled: vi.fn().mockResolvedValue(undefined),
  setInputSuggestionsOwner: vi.fn().mockResolvedValue(undefined),
  updateInputSuggestionsOwner: vi.fn().mockResolvedValue(undefined),
  clearInputSuggestionsOwner: vi.fn().mockResolvedValue(undefined),
}))

beforeEach(() => setActivePinia(createPinia()))

const mountTextarea = (modelValue = new EnhanceableText(''), attachTo?: HTMLElement, hint?: string) => shallowMount(DodoInputTextArea, {
  ...(attachTo ? { attachTo } : {}),
  ...(hint ? { slots: { default: hint } } : {}),
  props: {
    modelValue,
    title: 'Situation',
    assistContextId: 'test.situation',
    placeholder: 'Text eingeben ...',
  },
  global: {
    renderStubDefaultSlot: true,
    stubs: {
      DodoTextSuggestionHost: false,
      DodoTextSuggestionPanel: false,
    },
  },
})

const lastModelUpdate = (wrapper: ReturnType<typeof mountTextarea>): EnhanceableText => {
  const updates = wrapper.emitted('update:modelValue')
  expect(updates).toBeTruthy()
  return updates![updates!.length - 1][0] as EnhanceableText
}

const resizeObservers: Array<{ callback: () => void; observe: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn> }> = []

describe('DodoInputTextArea native textarea', () => {
  test('only annotates loading-time input whose assistance finishes after engine readiness', async () => {
    proofreadingManager.state.status = 'loading'
    const wrapper = mountTextarea(new EnhanceableText(''), document.body)
    let finish!: (value: { suggestions: [] }) => void
    let process: ReturnType<typeof vi.spyOn> | undefined
    try {
      wrapper.vm.openModal()
      await flushPromises()
      const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
      textarea.element.focus()
      await flushPromises()
      process = vi.spyOn(textAssistService, 'processInput').mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
      textarea.element.dispatchEvent(new InputEvent('beforeinput', {
        bubbles: true, cancelable: true, inputType: 'insertText', data: ' ',
      }))
      textarea.element.value = 'Patietn '
      textarea.element.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: ' ' }))
      await flushPromises()
      proofreadingManager.state.status = 'ready'
      await flushPromises()
      expect(wrapper.getComponent(DodoProofreading).props('issues')).toHaveLength(1)
      finish({ suggestions: [] })
      await flushPromises()
      expect(textarea.element.value).toBe('Patietn ')
      expect(wrapper.getComponent(DodoProofreading).props('issues')).toHaveLength(1)
    } finally { wrapper.unmount(); process?.mockRestore(); proofreadingManager.state.status = 'ready' }
  })

  beforeEach(() => {
    vi.mocked(setInputSuggestionsDisabled).mockClear()
    resizeObservers.length = 0
    vi.stubGlobal('ResizeObserver', class {
      observe = vi.fn()
      disconnect = vi.fn()
      constructor(readonly callback: () => void) { resizeObservers.push(this) }
    })
  })

  afterEach(() => { vi.unstubAllGlobals() })

  test('previews final text and keeps generated block controls in the editor', async () => {
    const block = new TextAreaBlock('test.situation', 'test', 'situation', 'Generated', []).render({ values: {}, active: {} })!
    const wrapper = mountTextarea(new EnhanceableText('Manual'))
    await wrapper.setProps({ blocks: [block], mandatory: true })
    expect(wrapper.get('.dd-input-preview').text()).toBe('Generated\nManual')
    expect(wrapper.get('.dd-input-preview').findComponent(DodoTextAreaBlocks).exists()).toBe(false)
    wrapper.vm.openModal()
    await flushPromises()
    expect(wrapper.get<HTMLTextAreaElement>('textarea').element.value).toBe('Manual')
    const renderer = wrapper.get('.dd-modal-data').getComponent(DodoTextAreaBlocks)
    renderer.vm.$emit('activation-change', block.id, false)
    expect(wrapper.emitted('activation-change')).toEqual([[block.id, false]])
    expect(wrapper.props('modelValue').value).toBe('Manual')
    await wrapper.setProps({ blocks: [{ ...block, text: 'Updated' }] })
    expect(wrapper.get<HTMLTextAreaElement>('textarea').element.value).toBe('Manual')
    expect(renderer.props('blocks')[0].text).toBe('Updated')
    expect(wrapper.get('.preview').text()).toBe('Updated\nManual')
    await wrapper.setProps({ blocks: [{ ...block, active: false }] })
    expect(wrapper.get('.preview').text()).toBe('Manual')
    await wrapper.setProps({ modelValue: new EnhanceableText('Edited manual text') })
    expect(wrapper.get('.preview').text()).toBe('Edited manual text')
    wrapper.unmount()
  })

  test('previews active blocks in order with line breaks and literal text', async () => {
    const block = new TextAreaBlock('test.first', 'test', 'situation', 'First\nsecond line', []).render({ values: {}, active: {} })!
    const wrapper = mountTextarea(new EnhanceableText('Manual\nlast line'))
    await wrapper.setProps({ blocks: [
      block,
      { ...block, id: 'test.inactive', text: 'Excluded', active: false },
      { ...block, id: 'test.last', text: '<b>Last block</b>' },
    ] })
    expect(wrapper.get('.dd-input-preview').text()).toBe('First\nsecond line\n<b>Last block</b>\nManual\nlast line')
    expect(wrapper.get('.preview').find('b').exists()).toBe(false)
    wrapper.unmount()
  })

  test('counts only active blocks toward the mandatory input state', async () => {
    const block = new TextAreaBlock('test', 'test', 'situation', 'Generated', []).render({ values: {}, active: {} })!
    const wrapper = mountTextarea()
    expect(wrapper.find('.dd-input-preview').exists()).toBe(false)
    await wrapper.setProps({ blocks: [block], mandatory: true })
    expect(wrapper.getComponent(IonButton).text()).toContain('bearbeiten')
    expect(wrapper.get('.preview').text()).toBe('Generated')
    await wrapper.setProps({ blocks: [{ ...block, active: false }] })
    expect(wrapper.getComponent(IonButton).text()).toContain('fehlt')
    expect(wrapper.find('.dd-input-preview').exists()).toBe(false)
    expect(wrapper.findComponent(DodoTextAreaBlocks).exists()).toBe(true)
    await wrapper.setProps({ blocks: [], modelValue: new EnhanceableText(' \n ') })
    expect(wrapper.find('.dd-input-preview').exists()).toBe(false)
    wrapper.unmount()
  })

  test.each([
    ['Patient Ende', 3, 3, 0, 'Patient Verbleib vor Ort Ende'],
    ['Alt Ende', 0, 3, 0, 'Verbleib vor Ort Ende'],
    ['', 0, 0, 1, 'Zielklinik '],
  ])('inserts a template into %j as a separate undo step', async (text, start, end, index, expected) => {
    const wrapper = mountTextarea(new EnhanceableText(text), document.body)
    try {
      expect(wrapper.find('.dd-template-trigger').exists()).toBe(false)
      await wrapper.setProps({ assistContextId: 'treatment.tasks' })
      wrapper.vm.openModal()
      await flushPromises()
      const textarea = wrapper.get<HTMLTextAreaElement>('textarea').element
      textarea.focus()
      textarea.setSelectionRange(start, end)
      await flushPromises()
      await wrapper.setProps({ modelValue: lastModelUpdate(wrapper) })
      const button = wrapper.get('.dd-template-trigger')
      await vi.waitFor(() => expect(button.getComponent(IonButton).props('disabled')).toBe(false))
      await button.trigger('pointerdown')
      button.getComponent(IonButton).vm.$emit('click', new MouseEvent('click'))
      await nextTick()
      const popover = wrapper.getComponent(DodoTemplatePopover)
      expect(popover.props('isOpen')).toBe(true)
      expect(textarea.selectionStart).toBe(start)
      const category = templatesForContext('treatment.tasks')[0] as TemplateCategory
      popover.vm.$emit('select', category.children[index])
      await flushPromises()
      expect(textarea.value).toBe(expected)
      expect(document.activeElement).toBe(textarea)
      expect(popover.props('isOpen')).toBe(false)
      const updated = lastModelUpdate(wrapper)
      expect(updated.value).toBe(expected)
      updated.undo()
      expect(updated.value).toBe(text)
      updated.redo()
      expect(updated.value).toBe(expected)
      const candidates = wrapper.getComponent(DodoTextSuggestionPanel).props('suggestions')
      if (index === 1) {
        expect(candidates).toHaveLength(5)
        expect(candidates.every(item => item.id.startsWith('follow-up:'))).toBe(true)
      }
    } finally { wrapper.unmount() }
  })

  test('reacts to saved catalogs, hides empty categories and uses custom suggestions', async () => {
    const settings = useTemplateSettingsStore()
    const wrapper = mountTextarea(new EnhanceableText(''), document.body)
    try {
      await wrapper.setProps({ assistContextId: 'situation' })
      wrapper.vm.openModal()
      await flushPromises()
      expect(wrapper.find('.dd-template-trigger').exists()).toBe(true)
      settings.config.fields.situation = [{ kind: 'category', id: 'empty', label: 'Empty', children: [] }]
      await nextTick()
      expect(wrapper.find('.dd-template-trigger').exists()).toBe(false)
      const template = { kind: 'template' as const, id: 'custom', label: 'Custom', text: 'Befund:', followUp: { kind: 'words' as const, words: ['wach', 'ansprechbar'] } }
      settings.config.fields.situation.push(template)
      await nextTick()
      const textarea = wrapper.get<HTMLTextAreaElement>('textarea').element
      textarea.focus()
      const button = wrapper.get('.dd-template-trigger').getComponent(IonButton)
      await vi.waitFor(() => expect(button.props('disabled')).toBe(false))
      button.vm.$emit('click', new MouseEvent('click'))
      await nextTick()
      const popover = wrapper.getComponent(DodoTemplatePopover)
      expect(popover.props('nodes')).toEqual([template])
      popover.vm.$emit('select', template)
      await flushPromises()
      expect(textarea.value).toBe('Befund: ')
      expect(wrapper.getComponent(DodoTextSuggestionPanel).props('suggestions').map(item => item.label)).toEqual(['wach', 'ansprechbar'])
      settings.config.fields.situation = []
      await nextTick()
      expect(wrapper.find('.dd-template-trigger').exists()).toBe(false)
    } finally { wrapper.unmount() }
  })

  test('commits preceding typing separately and restores selection after menu cancellation', async () => {
    const wrapper = mountTextarea(new EnhanceableText(''), document.body)
    try {
      await wrapper.setProps({ assistContextId: 'treatment.tasks' })
      wrapper.vm.openModal()
      await flushPromises()
      const textarea = wrapper.get<HTMLTextAreaElement>('textarea').element
      textarea.focus()
      await vi.waitFor(() => expect(wrapper.get('.dd-template-trigger').getComponent(IonButton).props('disabled')).toBe(false))
      await wrapper.get('textarea').setValue('Neu')
      textarea.setSelectionRange(1, 1)
      wrapper.get('.dd-template-trigger').getComponent(IonButton).vm.$emit('click', new MouseEvent('click'))
      await nextTick()
      const popover = wrapper.getComponent(DodoTemplatePopover)
      popover.vm.$emit('close')
      await flushPromises()
      expect(textarea.value).toBe('Neu')
      expect(textarea.selectionStart).toBe(1)
      wrapper.get('.dd-template-trigger').getComponent(IonButton).vm.$emit('click', new MouseEvent('click'))
      await nextTick()
      popover.vm.$emit('select', (templatesForContext('treatment.tasks')[0] as TemplateCategory).children[0])
      await flushPromises()
      const updated = lastModelUpdate(wrapper)
      expect(updated.value).toBe('Neu Verbleib vor Ort')
      updated.undo()
      expect(updated.value).toBe('Neu')
      updated.undo()
      expect(updated.value).toBe('')
    } finally { wrapper.unmount() }
  })

  test('disables templates during composition and while initialization is pending', async () => {
    let ready!: () => void
    const initialize = vi.spyOn(textAssistService, 'initialize').mockImplementationOnce(() => new Promise(resolve => { ready = resolve }))
    const wrapper = mountTextarea(new EnhanceableText(''), document.body)
    try {
      await wrapper.setProps({ assistContextId: 'treatment.tasks' })
      wrapper.vm.openModal()
      await nextTick()
      const trigger = wrapper.get('.dd-template-trigger')
      expect(trigger.getComponent(IonButton).props('disabled')).toBe(true)
      ready()
      await flushPromises()
      expect(trigger.getComponent(IonButton).props('disabled')).toBe(false)
      const textarea = wrapper.get<HTMLTextAreaElement>('textarea').element
      textarea.focus()
      textarea.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      await nextTick()
      expect(trigger.getComponent(IonButton).props('disabled')).toBe(true)
      await trigger.trigger('click')
      expect(wrapper.getComponent(DodoTemplatePopover).props('isOpen')).toBe(false)
      const enhanced = new EnhanceableText('')
      enhanced.isEnhancing = true
      await wrapper.setProps({ modelValue: enhanced })
      expect(wrapper.find('.dd-template-trigger').exists()).toBe(false)
    } finally { wrapper.unmount(); initialize.mockRestore() }
  })

  test('renders optional help through the shared hint', () => {
    const wrapper = shallowMount(DodoInputTextArea, {
      props: { modelValue: new EnhanceableText(''), title: 'Situation', assistContextId: 'test.hint' },
      slots: { default: '<strong>Hinweis</strong> zur Eingabe' },
      global: { renderStubDefaultSlot: true, stubs: { DodoHint: false } },
    })
    expect(wrapper.getComponent(DodoHint).props('variant')).toBe('info')
    expect(wrapper.get('.dd-modal-hint strong').text()).toBe('Hinweis')
    expect(wrapper.get('.dd-modal-hint').text()).toContain('zur Eingabe')
    expect(wrapper.get('.dd-modal-hint').attributes('role')).toBeUndefined()
    wrapper.unmount()
    const withoutHint = mountTextarea()
    expect(withoutHint.findComponent(DodoHint).exists()).toBe(false)
    withoutHint.unmount()
  })

  test('uses a multiline native control with correction disabled', () => {
    const wrapper = mountTextarea()
    const textarea = wrapper.get('textarea.dd-modal-textarea')

    expect(wrapper.find('ion-textarea-stub').exists()).toBe(false)
    expect(textarea.attributes()).toMatchObject({
      rows: '1',
      autocomplete: 'off',
      autocorrect: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
    })
  })

  test('preserves multiline input and commits it as one undoable edit', async () => {
    const wrapper = mountTextarea(new EnhanceableText('Vorher'))
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')

    await textarea.trigger('focus')
    await wrapper.setProps({ modelValue: lastModelUpdate(wrapper) })
    await textarea.setValue('Erste Zeile\nZweite Zeile')
    await textarea.trigger('blur')

    const updated = lastModelUpdate(wrapper)
    expect(updated.value).toBe('Erste Zeile\nZweite Zeile')
    expect(updated.canUndo).toBe(true)
    updated.undo()
    expect(updated.value).toBe('Vorher')
  })

  test('trims surrounding whitespace and blank lines when saving', async () => {
    const wrapper = mountTextarea(new EnhanceableText('Vorher'))
    wrapper.vm.openModal()
    await nextTick()
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')

    await textarea.trigger('focus')
    await wrapper.setProps({ modelValue: lastModelUpdate(wrapper) })
    await textarea.setValue('\n  Erste Zeile  \nZweite Zeile\n\n')
    await textarea.trigger('blur')
    await wrapper.setProps({ modelValue: lastModelUpdate(wrapper) })

    wrapper.getComponent(IonModal).vm.$emit('willDismiss')
    await nextTick()

    expect(lastModelUpdate(wrapper).value).toBe('Erste Zeile  \nZweite Zeile')
  })

  test('leaves height to layout when typing and reopening', async () => {
    const wrapper = mountTextarea(new EnhanceableText('Erste Zeile\nZweite Zeile'))
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    Object.defineProperty(textarea.element, 'scrollHeight', { configurable: true, value: 960 })

    for (let opening = 0; opening < 2; opening++) {
      wrapper.vm.openModal()
      wrapper.getComponent(IonModal).vm.$emit('didPresent')
      await flushPromises()
      await textarea.setValue('Zeile\n'.repeat(100))
      expect(textarea.element.style.height).toBe('')
      wrapper.getComponent(IonModal).vm.$emit('willDismiss')
      await nextTick()
    }
    expect(resizeObservers).toHaveLength(2)
    for (const observer of resizeObservers) {
      expect(observer.observe).toHaveBeenCalledWith(textarea.element)
      expect(observer.disconnect).toHaveBeenCalledOnce()
    }
    wrapper.unmount()
  })

  test('collapses help once on overflow, honors manual expansion, and resets on reopening', async () => {
    const wrapper = mountTextarea(new EnhanceableText(''), undefined, 'Hinweis')
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    let scrollHeight = 100
    Object.defineProperties(textarea.element, {
      clientHeight: { configurable: true, value: 100 },
      scrollHeight: { configurable: true, get: () => scrollHeight },
    })
    wrapper.vm.openModal()
    wrapper.getComponent(IonModal).vm.$emit('didPresent')
    await flushPromises()
    const toggle = () => wrapper.get('.dd-modal-help-toggle')
    expect(toggle().attributes('aria-expanded')).toBe('true')
    expect(wrapper.get('.dd-modal-help .dd-modal-help-collapse').attributes('aria-label')).toBe('Hinweise einklappen')
    expect(toggle().attributes('aria-controls')).toBe(wrapper.get('.dd-modal-hint').attributes('id'))
    await textarea.setValue('Kurzer Text')
    expect(toggle().attributes('aria-expanded')).toBe('true')

    scrollHeight = 200
    resizeObservers[0].callback()
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    await flushPromises()
    expect(toggle().attributes('aria-expanded')).toBe('false')
    expect(wrapper.get('.dd-modal-help').isVisible()).toBe(false)
    expect(wrapper.find('.dd-modal-help-collapse').exists()).toBe(false)
    expect(wrapper.get('.dd-modal-header-toolbar .dd-modal-help-toggle').attributes('aria-label')).toBe('Hinweise anzeigen')
    scrollHeight = 100
    await textarea.setValue('Kurz')
    expect(toggle().attributes('aria-expanded')).toBe('false')

    await toggle().trigger('click')
    scrollHeight = 300
    await textarea.setValue('Viel Text\n'.repeat(30))
    resizeObservers[0].callback()
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    await flushPromises()
    expect(toggle().attributes('aria-expanded')).toBe('true')

    wrapper.getComponent(IonModal).vm.$emit('willDismiss')
    await nextTick()
    await wrapper.setProps({ modelValue: lastModelUpdate(wrapper) })
    wrapper.vm.openModal()
    await nextTick()
    expect(toggle().attributes('aria-expanded')).toBe('true')
    wrapper.getComponent(IonModal).vm.$emit('didPresent')
    await flushPromises()
    // The existing long draft is also checked when opening.
    expect(toggle().attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
    expect(resizeObservers[1].disconnect).toHaveBeenCalledOnce()
  })

  test('does not collapse empty help and respects a manual toggle before overflow', async () => {
    const wrapper = mountTextarea(new EnhanceableText(''), undefined, 'Hinweis')
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    Object.defineProperties(textarea.element, {
      clientHeight: { configurable: true, value: 30 },
      scrollHeight: { configurable: true, value: 100 },
    })
    wrapper.vm.openModal()
    wrapper.getComponent(IonModal).vm.$emit('didPresent')
    await flushPromises()
    const toggle = () => wrapper.get('.dd-modal-help-toggle')
    expect(toggle().attributes('aria-expanded')).toBe('true')
    await toggle().trigger('click')
    await toggle().trigger('click')
    await textarea.setValue('Text that overflows')
    await flushPromises()
    expect(toggle().attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  test('synchronizes the underline with native scrolling and available width', async () => {
    const wrapper = mountTextarea()
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    const mirror = wrapper.get<HTMLDivElement>('.dd-modal-textarea-mirror')
    Object.defineProperty(textarea.element, 'clientWidth', { configurable: true, value: 240 })
    textarea.element.scrollTop = 120
    textarea.element.scrollLeft = 3
    await textarea.trigger('scroll')
    expect(mirror.element.scrollTop).toBe(120)
    expect(mirror.element.scrollLeft).toBe(3)
    expect(mirror.element.style.width).toBe('240px')
    await textarea.setValue('Alpha Beta')
    await textarea.trigger('focus')
    textarea.element.setSelectionRange(10, 10)
    await textarea.trigger('select')
    await nextTick()
    expect(mirror.element.scrollTop).toBe(120)
    wrapper.unmount()
  })

  test('underlines the complete active word without exposing the mirror to assistive technology', async () => {
    const wrapper = mountTextarea()
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    textarea.element.focus()
    await textarea.trigger('focus')
    await textarea.setValue('Erste\nNot-Arzt Ende')
    await flushPromises()

    textarea.element.setSelectionRange(10, 10)
    await textarea.trigger('select')
    await nextTick()

    const mirror = wrapper.get('.dd-modal-textarea-mirror')
    expect(mirror.attributes('aria-hidden')).toBe('true')
    expect(mirror.get('.dd-active-word').text()).toBe('Not-Arzt')
  })

  test('hides the active-word underline for selections, composition, and completed words', async () => {
    const wrapper = mountTextarea()
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    textarea.element.focus()
    await textarea.trigger('focus')
    await textarea.setValue('Alpha Beta')
    await flushPromises()

    textarea.element.setSelectionRange(6, 10)
    await textarea.trigger('select')
    expect(wrapper.get('.dd-active-word').text()).toBe('')

    textarea.element.setSelectionRange(10, 10)
    await textarea.trigger('select')
    expect(wrapper.get('.dd-active-word').text()).toBe('Beta')

    await textarea.trigger('compositionstart')
    expect(wrapper.get('.dd-active-word').text()).toBe('')

    await textarea.trigger('compositionend', { data: 'Beta' })
    await flushPromises()
    await textarea.setValue('Alpha ')
    await flushPromises()
    expect(wrapper.get('.dd-active-word').text()).toBe('')

    await textarea.trigger('blur')
    expect(wrapper.get('.dd-active-word').text()).toBe('')
  })

  test('suppresses suggestions only for the textarea focus lifecycle', async () => {
    const wrapper = mountTextarea()
    const textarea = wrapper.get('textarea')

    await textarea.trigger('focus')
    await textarea.trigger('blur')
    wrapper.unmount()

    expect(setInputSuggestionsOwner).toHaveBeenCalledWith(expect.any(String), true)
    expect(clearInputSuggestionsOwner).toHaveBeenCalled()
  })

  test('inserts quickie text at the current selection without removing line breaks', async () => {
    const wrapper = mountTextarea(new EnhanceableText('Anfang Ende'))
    await wrapper.setProps({ quickieKeys: [QU_SIT_Verlegung] })
    wrapper.vm.openModal()
    await nextTick()

    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    textarea.element.focus()
    textarea.element.setSelectionRange(7, 7)
    await textarea.trigger('focus')
    await wrapper.setProps({ modelValue: lastModelUpdate(wrapper) })

    const quickieButton = wrapper.findAllComponents(IonButton)
      .find((button) => button.text().trim() === 'Verlegung')
    expect(quickieButton).toBeTruthy()
    await quickieButton!.trigger('click')

    const quickie = wrapper.getComponent(DodoQuickieTemplate)
    quickie.vm.$emit('accept', 'Zeile 1\nZeile 2\n')
    await flushPromises()

    expect(lastModelUpdate(wrapper).value).toBe('Anfang Zeile 1\nZeile 2\nEnde')
  })

  test('shows @ snippets and applies one without moving the caret to the end', async () => {
    const wrapper = mountTextarea(new EnhanceableText('Ziel '))
    wrapper.vm.openModal()
    await nextTick()
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    textarea.element.focus()
    textarea.element.setSelectionRange(5, 5)
    await textarea.trigger('focus')
    textarea.element.dispatchEvent(new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      data: '@uni',
      inputType: 'insertText',
    }))
    await textarea.setValue('Ziel @uni')
    await flushPromises()

    const panel = wrapper.getComponent(DodoTextSuggestionPanel)
    await vi.waitFor(() => expect(panel.props('suggestions')).toHaveLength(1))
    const university = panel.props('suggestions').find(suggestion => suggestion.label === 'Uniklinik Dresden')!
    panel.vm.$emit('select', university)
    await flushPromises()

    expect(textarea.element.value).toBe('Ziel Uniklinik Dresden')
    expect(textarea.element.selectionStart).toBe('Ziel Uniklinik Dresden'.length)
  })

  test('automatically applies a unique @ location when a delimiter is typed', async () => {
    const wrapper = mountTextarea(new EnhanceableText('Ziel '), document.body)
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    textarea.element.focus()
    textarea.element.setSelectionRange(5, 5)
    await textarea.trigger('focus')

    textarea.element.dispatchEvent(new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      data: '@radebe',
      inputType: 'insertText',
    }))
    await textarea.setValue('Ziel @radebe')
    await flushPromises()

    textarea.element.dispatchEvent(new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      data: ' ',
      inputType: 'insertText',
    }))
    textarea.element.value = 'Ziel @radebe '
    textarea.element.setSelectionRange(13, 13)
    textarea.element.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      data: ' ',
      inputType: 'insertText',
    }))

    await vi.waitFor(() => {
      expect(textarea.element.value).toBe('Ziel KH Radebeul ')
      expect(textarea.element.selectionStart).toBe('Ziel KH Radebeul '.length)
    })
    wrapper.unmount()
  })

  test('marks ambiguous spelling on punctuation without moving the caret', async () => {
    const wrapper = mountTextarea(new EnhanceableText('Krankehaus Rest'), document.body)
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    textarea.element.focus()
    textarea.element.setSelectionRange(10, 10)
    await textarea.trigger('focus')

    textarea.element.dispatchEvent(new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      data: ',',
      inputType: 'insertText',
    }))
    textarea.element.value = 'Krankehaus, Rest'
    textarea.element.setSelectionRange(11, 11)
    textarea.element.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      data: ',',
      inputType: 'insertText',
    }))

    await vi.waitFor(() => {
      expect(textarea.element.value).toBe('Krankehaus, Rest')
      expect(textarea.element.selectionStart).toBe(11)
    })
    wrapper.unmount()
  })

  test('uses beforeinput Backspace to undo the immediately preceding correction', async () => {
    const wrapper = mountTextarea()
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    textarea.element.focus()
    await textarea.trigger('focus')
    await flushPromises()
    textarea.element.dispatchEvent(new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      data: ' ',
      inputType: 'insertText',
    }))
    await textarea.setValue('Patietn ')
    await vi.waitFor(() => expect(textarea.element.value).toBe('Patient '))

    textarea.element.dispatchEvent(new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      inputType: 'deleteContentBackward',
    }))
    await flushPromises()

    expect(textarea.element.value).toBe('Patietn')
    expect(textarea.element.selectionStart).toBe('Patietn'.length)
  })
})


describe('textarea dictionary quick-add', () => {
  beforeEach(() => {
    vi.spyOn(toastController, 'create').mockResolvedValue({ present: vi.fn().mockResolvedValue(undefined) } as unknown as HTMLIonToastElement)
  })
  afterEach(() => vi.restoreAllMocks())

  const selectText = async (text: string) => {
    const wrapper = mountTextarea(new EnhanceableText(text), document.body)
    wrapper.vm.openModal()
    await flushPromises()
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea')
    textarea.element.focus()
    textarea.element.setSelectionRange(0, text.length, 'backward')
    await textarea.trigger('select')
    await flushPromises()
    return { wrapper, textarea }
  }
  const quickAdd = (wrapper: ReturnType<typeof mountTextarea>) => wrapper.get('[aria-label="Auswahl zum Wörterbuch hinzufügen"]')

  test.each(['Not-Arzt', 'Patient ist beschwerdefrei'])('saves %s without opening the dictionary or changing the editor', async text => {
    const add = vi.spyOn(textAssistService, 'addUserWord').mockResolvedValue('added')
    const { wrapper, textarea } = await selectText(text)
    textarea.element.scrollTop = 50
    textarea.element.scrollLeft = 3
    const pointer = new Event('pointerdown', { bubbles: true, cancelable: true })
    quickAdd(wrapper).element.dispatchEvent(pointer)
    expect(pointer.defaultPrevented).toBe(true)
    await quickAdd(wrapper).trigger('click')
    await flushPromises()
    expect(add).toHaveBeenCalledWith(text)
    expect(textarea.element.value).toBe(text)
    expect(textarea.element.selectionStart).toBe(0)
    expect(textarea.element.selectionEnd).toBe(text.length)
    expect(textarea.element.selectionDirection).toBe('backward')
    expect(textarea.element.scrollTop).toBe(50)
    expect(textarea.element.scrollLeft).toBe(3)
    expect(document.activeElement).toBe(textarea.element)
    expect(wrapper.getComponent(DodoUserDictionaryModal).props('isOpen')).toBe(false)
    expect(toastController.create).toHaveBeenCalledWith(expect.objectContaining({ message: 'Zum Wörterbuch hinzugefügt.' }))
    textarea.element.setSelectionRange(0, 0)
    document.dispatchEvent(new Event('selectionchange'))
    await nextTick()
    expect(wrapper.find('[aria-label="Eigenes Wörterbuch"]').exists()).toBe(true)
    wrapper.unmount()
  })

  test('ignores whitespace and punctuation selections and disables quick-add during composition', async () => {
    const { wrapper, textarea } = await selectText('123 ! Alpha')
    textarea.element.setSelectionRange(0, 5)
    await textarea.trigger('select')
    expect(wrapper.find('[aria-label="Eigenes Wörterbuch"]').exists()).toBe(true)
    textarea.element.setSelectionRange(6, 11)
    await textarea.trigger('select')
    await textarea.trigger('compositionstart')
    expect(quickAdd(wrapper).attributes('disabled')).toBe('true')
    wrapper.unmount()
  })

  test('captures the selection before saving and ignores repeated activation', async () => {
    let finish!: (result: 'added') => void
    const add = vi.spyOn(textAssistService, 'addUserWord').mockImplementation(() => new Promise(resolve => { finish = resolve }))
    const { wrapper, textarea } = await selectText('Patient ist beschwerdefrei')
    await quickAdd(wrapper).trigger('click')
    expect(quickAdd(wrapper).attributes('disabled')).toBe('true')
    await quickAdd(wrapper).trigger('click')
    expect(add).toHaveBeenCalledTimes(1)
    textarea.element.setSelectionRange(8, 11)
    await textarea.trigger('select')
    finish('added')
    await flushPromises()
    expect(add).toHaveBeenCalledWith('Patient ist beschwerdefrei')
    expect(textarea.element.selectionStart).toBe(8)
    expect(textarea.element.selectionEnd).toBe(11)
    wrapper.unmount()
  })

  test('reports duplicates and failed saves, then allows retry', async () => {
    vi.spyOn(textAssistService, 'addUserWord').mockResolvedValueOnce('already-present').mockRejectedValueOnce(new Error('Full')).mockResolvedValue('added')
    const { wrapper } = await selectText('Patient ist beschwerdefrei')
    for (const message of ['Bereits im Wörterbuch vorhanden.', 'Die Auswahl konnte nicht hinzugefügt werden. Bitte erneut versuchen.', 'Zum Wörterbuch hinzugefügt.']) {
      await quickAdd(wrapper).trigger('click')
      await flushPromises()
      expect(toastController.create).toHaveBeenLastCalledWith(expect.objectContaining({ message }))
      expect(quickAdd(wrapper).attributes('disabled')).toBe('false')
    }
    wrapper.unmount()
  })

  test('restores focus for keyboard activation and resets the selection when reopening', async () => {
    vi.spyOn(textAssistService, 'addUserWord').mockResolvedValue('added')
    const { wrapper, textarea } = await selectText('Not-Arzt')
    textarea.element.blur()
    await quickAdd(wrapper).trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(textarea.element)
    expect(textarea.element.selectionEnd).toBe(8)
    wrapper.getComponent(IonModal).vm.$emit('willDismiss')
    await nextTick()
    wrapper.vm.openModal()
    await nextTick()
    expect(wrapper.find('[aria-label="Eigenes Wörterbuch"]').exists()).toBe(true)
    wrapper.unmount()
  })
})
