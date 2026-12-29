import { createPinia, setActivePinia } from 'pinia'
import { flushPromises, mount, shallowMount } from '@vue/test-utils'
import { defineComponent, nextTick, onMounted, ref } from 'vue'
import { afterEach, beforeEach, beforeAll, describe, expect, test, vi } from 'vitest'

import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoInputSelectOptional from '@/components/inputs/DodoInputSelectOptional.vue'
import DodoInputQuick from '@/components/inputs/DodoInputQuick.vue'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
import DodoInputTextOptional from '@/components/inputs/DodoInputTextOptional.vue'
import DodoProofreading from '@/components/inputs/DodoProofreading.vue'
import { proofreadingManager } from '@/services/proofreading/ProofreadingManager'
import DodoTextSuggestionHost from '@/components/text-assist/DodoTextSuggestionHost.vue'
import DodoTextSuggestionPanel from '@/components/text-assist/DodoTextSuggestionPanel.vue'
import { setInputSuggestionsDisabled, setInputSuggestionsOwner, clearInputSuggestionsOwner } from '@/plugins/input-suggestions'
import { textAssistService, type ImeDictionary, type ImeMode, type TextSuggestion } from '@/services/text-assist'
import { useProofreadingSettingsStore } from '@/store/proofreading-settings'
import { useDokuStore } from '@/store/doku'
import AbcdeDisabilityCard from '@/views/doku/abcde/AbcdeDisabilityCard.vue'
import { provideTextSuggestionScope } from '@/services/text-assist/text-suggestions'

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

const IonInputStub = defineComponent({
  name: 'IonInput',
  inheritAttrs: false,
  props: {
    modelValue: String,
    readonly: Boolean,
    autocomplete: String,
    autocorrect: String,
    autocapitalize: String,
    spellcheck: Boolean,
  },
  emits: ['update:modelValue', 'ionBlur'],
  setup(props, { emit }) {
    const host = ref<HTMLElement | null>(null)
    const input = ref<HTMLInputElement | null>(null)

    onMounted(() => {
      input.value!.value = props.modelValue ?? ''
      Object.defineProperties(host.value!, {
        getInputElement: { value: async () => input.value! },
        setFocus: { value: async () => input.value!.focus() },
        value: {
          get: () => input.value!.value,
          set: (value: string) => { input.value!.value = value },
        },
      })
    })

    return { emit, host, input }
  },
  template: `
    <div ref="host">
      <input
        ref="input"
        @input="emit('update:modelValue', $event.target.value)"
        @blur="emit('ionBlur')"
      />
    </div>
  `,
})

const mountInput = (imeDictionary?: ImeDictionary) => shallowMount(DodoInputText, {
  attachTo: document.body,
  props: {
    modelValue: '',
    ...(imeDictionary === undefined ? {} : { imeDictionary }),
  },
  global: {
    stubs: { IonInput: IonInputStub },
  },
})

const AssistedInputHarness = defineComponent({
  components: { DodoInputText, DodoTextSuggestionHost },
  props: { imeDictionary: Object, imeMode: String, suggestionSymbols: Array },
  setup() {
    provideTextSuggestionScope()
    const value = ref('')
    return { value }
  },
  template: `
    <DodoInputText
      v-model="value"
      :ime-dictionary="imeDictionary"
      :ime-mode="imeMode"
      :suggestion-symbols="suggestionSymbols"
      assist-context-id="test.single-line"
    />
    <DodoTextSuggestionHost />
  `,
})

const mountAssistedInput = (imeMode?: ImeMode, suggestionSymbols?: string[]) => mount(AssistedInputHarness, {
  attachTo: document.body,
  props: { ...(imeMode ? { imeMode } : { imeDictionary: {} }), suggestionSymbols },
  global: { stubs: { IonInput: IonInputStub } },
})

const insertText = (input: HTMLInputElement, before: string, after: string, data: string | null) => {
  input.value = before
  input.setSelectionRange(before.length, before.length)
  input.dispatchEvent(new InputEvent('beforeinput', {
    bubbles: true,
    cancelable: true,
    data,
    inputType: 'insertText',
  }))
  input.value = after
  input.setSelectionRange(after.length, after.length)
  input.dispatchEvent(new InputEvent('input', {
    bubbles: true,
    data,
    inputType: 'insertText',
  }))
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.mocked(setInputSuggestionsDisabled).mockClear()
  document.body.innerHTML = ''
})

describe('DodoInputText symbol suggestions', () => {
  beforeAll(() => textAssistService.initialize())
  beforeEach(() => {
    vi.spyOn(textAssistService.suggestions, 'getSuggestions').mockResolvedValue([])
  })

  test('offers + without word suggestions and concatenates names while preserving focus', async () => {
    const wrapper = mountAssistedInput(undefined, ['+'])
    await wrapper.setProps({ imeDictionary: { autocorrect: ['capitalize'] } })
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    await flushPromises()
    const panel = wrapper.getComponent(DodoTextSuggestionPanel)
    expect(panel.props('suggestions')).toMatchObject([{ type: 'symbol', label: '+' }])

    insertText(input, '', 'Mama', 'Mama')
    await flushPromises()
    const learn = vi.spyOn(textAssistService.learning, 'recordSequence')
    await panel.get('button').trigger('pointerdown')
    await panel.get('button').trigger('click')
    await flushPromises()
    expect(input.value).toBe('Mama+')
    expect(input.selectionStart).toBe(5)
    expect(input.selectionEnd).toBe(5)
    expect(document.activeElement).toBe(input)
    expect(learn).not.toHaveBeenCalled()

    insertText(input, 'Mama+', 'Mama+Onkel', 'Onkel')
    await flushPromises()
    expect(input.value).toBe('Mama+Onkel')
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('Mama+Onkel')
    wrapper.unmount()
  })

  test.each([
    ['', 0, 0, '+', 1],
    ['MamaOnkel', 4, 4, 'Mama+Onkel', 5],
    ['Mama und Onkel', 4, 9, 'Mama+Onkel', 5],
    ['Mama ', 5, 5, 'Mama +', 6],
  ])('inserts into the live selection in %j', async (text, start, end, expected, cursor) => {
    const wrapper = mountAssistedInput(undefined, ['+'])
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    await flushPromises()
    // Keep the suggestion's original range: selection must be resolved at click time.
    input.value = text
    input.setSelectionRange(start, end)
    await wrapper.getComponent(DodoTextSuggestionPanel).get('button').trigger('click')
    await flushPromises()
    expect(input.value).toBe(expected)
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe(expected)
    expect(input.selectionStart).toBe(cursor)
    expect(input.selectionEnd).toBe(cursor)
    expect(document.activeElement).toBe(input)
    wrapper.unmount()
  })

  test('hides symbols during composition and on blur, rejecting a stale composition click', async () => {
    const wrapper = mountAssistedInput(undefined, ['+'])
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    await flushPromises()
    const panel = wrapper.getComponent(DodoTextSuggestionPanel)
    const symbol = panel.props('suggestions')[0]
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    await flushPromises()
    expect(panel.props('suggestions')).toEqual([])
    panel.vm.$emit('select', symbol)
    await flushPromises()
    expect(input.value).toBe('')
    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '' }))
    await flushPromises()
    expect(panel.props('suggestions')).toMatchObject([{ type: 'symbol', label: '+' }])

    let finish!: (suggestions: TextSuggestion[]) => void
    vi.mocked(textAssistService.suggestions.getSuggestions).mockImplementationOnce(() =>
      new Promise(resolve => { finish = resolve }))
    insertText(input, '', 'Mama', 'Mama')
    await flushPromises()
    input.blur()
    finish([])
    await flushPromises()
    expect(panel.props('suggestions')).toEqual([])
    wrapper.unmount()
  })

  test('prepends + while preserving word completion after the separator', async () => {
    vi.mocked(textAssistService.suggestions.getSuggestions).mockResolvedValue([{
      id: 'word:onkel', label: 'Onkel', replacement: 'Onkel', type: 'word', source: 'learned',
      score: 1, start: 5, end: 8,
    }])
    const wrapper = mountAssistedInput(undefined, ['+'])
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    insertText(input, '', 'Mama+Onk', 'Mama+Onk')
    await flushPromises()
    const panel = wrapper.getComponent(DodoTextSuggestionPanel)
    expect(panel.findAll('button').map(button => button.text())).toEqual(['+', 'Onkel'])
    await panel.findAll('button')[1].trigger('click')
    await flushPromises()
    expect(input.value).toBe('Mama+Onkel')
    expect(input.selectionStart).toBe(10)
    wrapper.unmount()
  })

  test('only shows explicitly configured symbols and supports changing them on a focused field', async () => {
    const wrapper = mountAssistedInput()
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    await flushPromises()
    const panel = wrapper.getComponent(DodoTextSuggestionPanel)
    expect(panel.props('suggestions')).toEqual([])
    await wrapper.setProps({ imeDictionary: undefined, suggestionSymbols: ['+'] })
    await flushPromises()
    expect(panel.props('suggestions')).toMatchObject([{ type: 'symbol', label: '+' }])
    await wrapper.setProps({ imeMode: 'locations' })
    await flushPromises()
    expect(panel.props('suggestions').some(suggestion => suggestion.type === 'symbol')).toBe(false)
    await wrapper.setProps({ imeMode: undefined, suggestionSymbols: [] })
    await flushPromises()
    expect(panel.props('suggestions')).toEqual([])
    wrapper.unmount()
  })
})

describe('DodoInputText location IME', () => {
  beforeAll(() => textAssistService.initialize())

  test('shows only locations without a dictionary or @ and applies the selected location', async () => {
    const wrapper = mountAssistedInput('locations')
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    await flushPromises()
    const panel = wrapper.getComponent(DodoTextSuggestionPanel)
    expect(panel.props('suggestions')).toHaveLength(5)
    expect(wrapper.find('[aria-label="Textbaustein einfügen"]').exists()).toBe(false)
    insertText(input, '', 'ukd', 'ukd')
    await flushPromises()
    expect(panel.props('suggestions')).toMatchObject([{ replacement: 'Uniklinik Dresden' }])
    await panel.get('button').trigger('click')
    await flushPromises()
    expect(input.value).toBe('Uniklinik Dresden')
    expect(input.selectionStart).toBe(input.value.length)
    expect(document.activeElement).toBe(input)
    expect(wrapper.getComponent(DodoInputText).emitted('update:modelValue')?.at(-1)).toEqual(['Uniklinik Dresden'])
    expect(panel.props('suggestions')).toEqual([])
    expect(wrapper.find('[aria-label="Textbaustein einfügen"]').exists()).toBe(false)
    input.blur()
    input.focus()
    await flushPromises()
    expect(panel.props('suggestions')).toEqual([])
    insertText(input, 'Uniklinik Dresden', 'Uniklinik Dre', null)
    await flushPromises()
    expect(panel.props('suggestions')).toHaveLength(1)
    wrapper.unmount()
  })

  test('automatically accepts a unique location on space and preserves free text without matches', async () => {
    const wrapper = mountAssistedInput('locations')
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    insertText(input, 'ukd', 'ukd ', ' ')
    await flushPromises()
    expect(input.value).toBe('Uniklinik Dresden ')
    expect(input.selectionStart).toBe(input.value.length)
    expect(wrapper.getComponent(DodoTextSuggestionPanel).props('suggestions')).toEqual([])
    insertText(input, 'Andere Klinik', 'Andere Klinik ', ' ')
    await flushPromises()
    expect(input.value).toBe('Andere Klinik ')
    wrapper.unmount()
  })

  test('reactivates a focused field on mode changes and ignores an old pending result', async () => {
    let finish!: (value: TextSuggestion[]) => void
    vi.spyOn(textAssistService, 'getSuggestions').mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
    const wrapper = mountAssistedInput()
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    await flushPromises()
    await wrapper.setProps({ imeMode: 'locations' })
    await flushPromises()
    const panel = wrapper.getComponent(DodoTextSuggestionPanel)
    expect(panel.props('suggestions')).toHaveLength(5)
    expect(wrapper.find('[aria-label="Textbaustein einfügen"]').exists()).toBe(false)
    finish([])
    await flushPromises()
    expect(panel.props('suggestions')).toHaveLength(5)
    await wrapper.setProps({ imeMode: 'default' })
    await flushPromises()
    expect(wrapper.find('[aria-label="Textbaustein einfügen"]').exists()).toBe(false)
    await wrapper.setProps({ imeDictionary: undefined })
    await flushPromises()
    expect(wrapper.find('.dd-suggestion-panel').exists()).toBe(false)
    expect(wrapper.getComponent(IonInputStub).props('autocomplete')).toBeUndefined()
    wrapper.unmount()
  })

  test.each([
    ['ukd', 'Uniklinik Dresden'],
    ['@uni', 'Uniklinik Dresden'],
    ['  Uniklinik Dre  ', 'Uniklinik Dresden'],
    ['rad', 'rad'],
    ['Andere Klinik', 'Andere Klinik'],
    ['', ''],
    ['@', '@'],
  ])('commits only a unique nonempty location on blur: %j', async (query, expected) => {
    const wrapper = mountAssistedInput('locations')
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    insertText(input, '', query, query)
    input.blur()
    // The model must already be final when a subsequent save click is handled.
    expect(wrapper.getComponent(DodoInputText).emitted('update:modelValue')?.at(-1)).toEqual([expected])
    await flushPromises()
    expect(input.value).toBe(expected)
    expect(wrapper.find('.dd-suggestion-panel').exists()).toBe(false)
    wrapper.unmount()
  })

  test('does not complete a location while composition is active on blur', async () => {
    const wrapper = mountAssistedInput('locations')
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    insertText(input, '', 'ukd', 'ukd')
    input.blur()
    await flushPromises()
    expect(input.value).toBe('ukd')
    wrapper.unmount()
  })

  test('does not revive locations from an input request after blur', async () => {
    let finish!: (value: { suggestions: TextSuggestion[] }) => void
    vi.spyOn(textAssistService, 'processInput').mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
    const wrapper = mountAssistedInput('locations')
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    await flushPromises()
    const candidates = wrapper.getComponent(DodoTextSuggestionPanel).props('suggestions')
    insertText(input, '', 'u', 'u')
    await flushPromises()
    input.blur()
    finish({ suggestions: candidates })
    await flushPromises()
    expect(wrapper.find('.dd-suggestion-panel').exists()).toBe(false)
    wrapper.unmount()
  })
})

describe('DodoInputText single-line IME', () => {
  test('only annotates loading-time input whose assistance finishes after engine readiness', async () => {
    proofreadingManager.state.status = 'loading'
    const wrapper = mountInput({})
    let finish!: (value: { suggestions: [] }) => void
    try {
      await flushPromises()
      const input = wrapper.get<HTMLInputElement>('input').element
      input.focus()
      await flushPromises()
      vi.spyOn(textAssistService, 'processInput').mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
      insertText(input, 'Patietn', 'Patietn ', ' ')
      await flushPromises()
      proofreadingManager.state.status = 'ready'
      await flushPromises()
      expect(wrapper.getComponent(DodoProofreading).props('issues')).toHaveLength(1)
      finish({ suggestions: [] })
      await flushPromises()
      expect(input.value).toBe('Patietn ')
      expect(wrapper.getComponent(DodoProofreading).props('issues')).toHaveLength(1)
    } finally { wrapper.unmount(); proofreadingManager.state.status = 'ready' }
  })

  test.each(['cancelable', 'non-cancelable', 'input-only', 'ime-selection'] as const)('undoes a proof transaction after %s backward deletion', async mode => {
    textAssistService.repository.getState().userDictionary = []
    textAssistService.repository.getState().rejectedCorrections = []
    const wrapper = mountInput({})
    await flushPromises()
    const input = wrapper.get('input').element as HTMLInputElement
    input.focus()
    insertText(input, 'Patietn', 'Patietn ', ' ')
    await vi.waitFor(() => expect(input.value).toBe('Patient '))
    if (mode === 'ime-selection') input.setSelectionRange(7, 8)
    const before = new InputEvent('beforeinput', { bubbles: true, cancelable: mode === 'cancelable', inputType: 'deleteContentBackward' })
    if (mode !== 'input-only') input.dispatchEvent(before)
    if (!before.defaultPrevented) {
      input.value = 'Patient'
      input.setSelectionRange(7, 7)
      input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }))
    }
    await flushPromises()
    expect(input.value).toBe('Patietn')
    expect(input.selectionStart).toBe(7)
    wrapper.unmount()
  })
  test('leaves native input behavior unchanged when no dictionary prop is present', async () => {
    const process = vi.spyOn(textAssistService, 'processAutomaticInput')
    const wrapper = mountInput()
    await flushPromises()
    const input = wrapper.get('input').element as HTMLInputElement

    insertText(input, 'lt', 'lt ', ' ')
    await flushPromises()

    expect(input.value).toBe('lt ')
    expect(process).not.toHaveBeenCalled()
    expect(wrapper.getComponent(IonInputStub).props()).toMatchObject({
      readonly: false,
      autocomplete: undefined,
      autocorrect: 'on',
    })
    wrapper.unmount()
    expect(setInputSuggestionsDisabled).not.toHaveBeenCalled()
  })

  test('applies a local shortcut, preserves the caret, and supports immediate Backspace undo', async () => {
    const wrapper = mountInput({ shortcuts: { dd: 'DokuDongle' } })
    await flushPromises()
    const input = wrapper.get('input').element as HTMLInputElement
    input.focus()

    insertText(input, 'dd', 'dd ', ' ')
    await wrapper.setProps({ imeDictionary: { shortcuts: { dd: 'DokuDongle' } } })
    await vi.waitFor(() => expect(input.value).toBe('DokuDongle '))
    expect(input.selectionStart).toBe(11)
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toBe('DokuDongle ')

    input.dispatchEvent(new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      inputType: 'deleteContentBackward',
    }))
    await flushPromises()

    expect(input.value).toBe('dd')
    expect(input.selectionStart).toBe(2)
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toBe('dd')
    wrapper.unmount()
  })

  test('corrects a typo to a field-local dictionary word after a delimiter', async () => {
    const wrapper = mountInput({ words: ['DokuDongle'] })
    await flushPromises()
    const input = wrapper.get('input').element as HTMLInputElement

    input.focus()
    insertText(input, 'DokuDongel', 'DokuDongel ', ' ')
    await vi.waitFor(() => expect(input.value).toBe('DokuDongle '))

    expect(input.selectionStart).toBe(11)
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toBe('DokuDongle ')
    wrapper.unmount()
  })

  test('applies configured field autocorrection and supports immediate Backspace undo', async () => {
    const wrapper = mountInput({ autocorrect: ['capitalize'] })
    await flushPromises()
    const input = wrapper.get('input').element as HTMLInputElement

    insertText(input, 'max', 'max ', ' ')
    await vi.waitFor(() => expect(input.value).toBe('Max '))

    input.dispatchEvent(new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      inputType: 'deleteContentBackward',
    }))
    await flushPromises()

    expect(input.value).toBe('max')
    expect(input.selectionStart).toBe(3)
    wrapper.unmount()
  })

  test('publishes live corrections and v-model before delayed suggestions, ignoring stale results', async () => {
    const wrapper = mountAssistedInput()
    await wrapper.setProps({ imeDictionary: { autocorrect: ['capitalize'] } })
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    await flushPromises()
    const latest: TextSuggestion[] = [{
      id: 'latest', label: 'Hallo', replacement: 'Hallo', type: 'word', source: 'learned',
      score: 1, start: 0, end: 2,
    }]
    let finish!: (suggestions: TextSuggestion[]) => void
    const suggestions = vi.spyOn(textAssistService, 'getSuggestions')
      .mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
      .mockResolvedValue(latest)

    insertText(input, '', 'h', 'h')
    await flushPromises()
    expect(input.value).toBe('H')
    expect(input.selectionStart).toBe(1)
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('H')
    expect(suggestions.mock.calls[0][2].text).toBe('H')

    insertText(input, 'H', 'Ha', 'a')
    await flushPromises()
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('Ha')
    expect(suggestions.mock.calls[1][2].text).toBe('Ha')
    expect(wrapper.getComponent(DodoTextSuggestionPanel).props('suggestions')).toEqual(latest)
    finish([])
    await flushPromises()
    expect(input.value).toBe('Ha')
    expect(input.selectionStart).toBe(2)
    expect(wrapper.getComponent(DodoTextSuggestionPanel).props('suggestions')).toEqual(latest)
    wrapper.unmount()
  })

  test.each(['cancelable', 'non-cancelable', 'input-only'])(
    'undoes live capitalization once using %s Backspace and preserves the lowercase word', async mode => {
      const wrapper = mountInput({ autocorrect: ['capitalize'] })
      await flushPromises()
      const input = wrapper.get<HTMLInputElement>('input').element
      insertText(input, '', 'w', 'w')
      await flushPromises()
      expect(input.value).toBe('W')

      const backspace = async () => {
        const before = new InputEvent('beforeinput', {
          bubbles: true, cancelable: mode === 'cancelable', inputType: 'deleteContentBackward',
        })
        if (mode !== 'input-only') input.dispatchEvent(before)
        if (!before.defaultPrevented) {
          const cursor = input.selectionStart!
          input.value = input.value.slice(0, cursor - 1) + input.value.slice(cursor)
          input.setSelectionRange(cursor - 1, cursor - 1)
          input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }))
        }
        await flushPromises()
      }
      await backspace()
      expect(input.value).toBe('w')
      expect(input.selectionStart).toBe(1)
      expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toBe('w')
      insertText(input, 'w', 'wo', 'o')
      await flushPromises()
      expect(input.value).toBe('wo')
      await backspace()
      expect(input.value).toBe('w')
      await backspace()
      expect(input.value).toBe('')
      wrapper.unmount()
    },
  )

  test('capitalizes completed composition while leaving the active composition untouched', async () => {
    const wrapper = mountInput({ autocorrect: ['capitalize'] })
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    insertText(input, '', 'ä', 'ä')
    await flushPromises()
    expect(input.value).toBe('ä')
    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'ä' }))
    await flushPromises()
    expect(input.value).toBe('Ä')
    expect(input.selectionStart).toBe(1)
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toBe('Ä')
    wrapper.unmount()
  })

  test('does not run field autocorrection on blur without a delimiter', async () => {
    const wrapper = mountInput({ autocorrect: ['capitalize'] })
    await flushPromises()
    const input = wrapper.get('input').element as HTMLInputElement
    input.value = '  max'

    input.dispatchEvent(new FocusEvent('blur', { bubbles: true }))
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toBe('max')
    wrapper.unmount()
  })

  test('shows and applies @ location suggestions through the scoped host', async () => {
    const wrapper = mountAssistedInput()
    await flushPromises()
    const input = wrapper.get('input').element as HTMLInputElement
    input.focus()

    insertText(input, '', '@uni', '@uni')
    const panel = wrapper.getComponent(DodoTextSuggestionPanel)
    await vi.waitFor(() => expect(panel.props('suggestions')).toHaveLength(1))
    const suggestion = panel.props('suggestions')[0]
    expect(suggestion.label).toBe('Uniklinik Dresden')

    panel.vm.$emit('select', suggestion)
    await flushPromises()

    expect(input.value).toBe('Uniklinik Dresden')
    expect(input.selectionStart).toBe('Uniklinik Dresden'.length)
    input.blur()
    await flushPromises()
    expect(panel.props('suggestions')).toEqual([])
    wrapper.unmount()
  })

  test('automatically expands a unique @ location after a delimiter', async () => {
    const wrapper = mountAssistedInput()
    await flushPromises()
    const input = wrapper.get('input').element as HTMLInputElement
    input.focus()

    insertText(input, '', '@radebe', '@radebe')
    await vi.waitFor(() => {
      expect(wrapper.getComponent(DodoTextSuggestionPanel).props('suggestions')).toHaveLength(1)
    })
    insertText(input, '@radebe', '@radebe ', ' ')

    await vi.waitFor(() => expect(input.value).toBe('KH Radebeul '))
    expect(input.selectionStart).toBe('KH Radebeul '.length)
    wrapper.unmount()
  })

  test('suppresses platform suggestions only for enabled focus and ignores active composition', async () => {
    const wrapper = mountInput({ shortcuts: { dd: 'DokuDongle' } })
    await flushPromises()
    const input = wrapper.get('input').element as HTMLInputElement

    input.focus()
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' }))
    input.value = 'dd'
    input.setSelectionRange(2, 2)
    input.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      data: 'dd',
      inputType: 'insertCompositionText',
      isComposing: true,
    }))
    await flushPromises()
    expect(input.value).toBe('dd')

    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'dd' }))
    input.blur()
    await flushPromises()
    expect(setInputSuggestionsOwner).toHaveBeenCalledWith(expect.any(String), true)
    expect(clearInputSuggestionsOwner).toHaveBeenCalled()
    wrapper.unmount()
  })

  test('falls back to editable native input when initialization fails', async () => {
    vi.spyOn(textAssistService, 'initialize').mockRejectedValueOnce(new Error('unavailable'))
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = mountInput({})
    await flushPromises()

    expect(wrapper.getComponent(IonInputStub).props('readonly')).toBe(false)
    expect(wrapper.getComponent(IonInputStub).props('autocorrect')).toBe('off')
    const input = wrapper.get('input').element as HTMLInputElement
    insertText(input, 'Text', 'Text ', ' ')
    await flushPromises()
    expect(input.value).toBe('Text ')
    wrapper.unmount()
  })
})

describe('explicit single-line proofreading', () => {
  test.each([true, false, undefined])('respects proofreading=%s without a dictionary', async proofreading => {
    const wrapper = mountInput()
    await wrapper.setProps({ proofreading })
    await flushPromises()
    const input = wrapper.get<HTMLInputElement>('input').element
    input.focus()
    await flushPromises()
    insertText(input, '', 'Krankehaus ', 'Krankehaus ')
    await flushPromises()
    const proof = wrapper.getComponent(DodoProofreading)
    expect(proof.props('active')).toBe(proofreading === true)
    expect(proof.props('issues')).toHaveLength(proofreading === true ? 1 : 0)
    expect(wrapper.getComponent(IonInputStub).props('spellcheck')).toBe(proofreading !== true)
    wrapper.unmount()
  })

  test('keeps explicit opt-in inactive in system mode and opt-out inactive with a dictionary', async () => {
    const settings = useProofreadingSettingsStore()
    await settings.hydrate()
    await settings.setMode('system')
    const wrapper = mountInput()
    try {
      await wrapper.setProps({ proofreading: true })
      await flushPromises()
      const input = wrapper.get<HTMLInputElement>('input').element
      input.focus()
      insertText(input, '', 'Krankehaus ', 'Krankehaus ')
      await flushPromises()
      expect(wrapper.getComponent(DodoProofreading).props('active')).toBe(false)
      expect(wrapper.getComponent(IonInputStub).props('spellcheck')).toBe(true)
      await wrapper.setProps({ proofreading: false, imeDictionary: {} })
      await settings.setMode('app')
      await flushPromises()
      expect(wrapper.getComponent(DodoProofreading).props('active')).toBe(false)
      expect(wrapper.getComponent(DodoProofreading).props('issues')).toEqual([])
    } finally { wrapper.unmount(); await settings.setMode('app') }
  })

  test.each(['sensitivity', 'paraesthesia'] as const)('corrects and undoes %s without changing its assessment', async field => {
    const store = useDokuStore()
    store.doku.xabcDe.neuro.assessed = true
    store.doku.xabcDe.neuro.value.assessment[field] = 'inactive'
    const wrapper = shallowMount(AbcdeDisabilityCard, {
      attachTo: document.body,
      global: {
        renderStubDefaultSlot: true,
        stubs: { DodoExaminationItem: false, DodoInputTextOptional: false, DodoInputText: false, IonInput: IonInputStub },
      },
    })
    try {
      const row = wrapper.get(`[data-examination="${field}"]`)
      await row.get('.activate-examination').trigger('click')
      await flushPromises()
      const text = row.getComponent(DodoInputText)
      expect(text.props('proofreading')).toBe(true)
      expect(text.props('imeDictionary')).toBeUndefined()
      const input = text.get<HTMLInputElement>('input').element
      input.focus()
      await flushPromises()
      insertText(input, '', 'Krankehaus ', 'Krankehaus ')
      await flushPromises()
      const proof = text.getComponent(DodoProofreading)
      expect(proof.props('issues')).toHaveLength(1)
      proof.vm.$emit('replace', proof.props('issues')[0], 'Krankenhaus')
      await flushPromises()
      const neuro = store.doku.xabcDe.neuro.value
      expect(neuro[field].value).toBe('Krankenhaus ')
      expect(neuro[field].active).toBe(true)
      expect(neuro.assessment[field]).toBe('active')
      expect(document.activeElement).toBe(input)
      input.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'z', ctrlKey: true }))
      await flushPromises()
      expect(neuro[field].value).toBe('Krankehaus ')
      expect(neuro[field].active).toBe(true)
      expect(neuro.assessment[field]).toBe('active')
    } finally { wrapper.unmount() }
  })
})

describe('single-line IME dictionary forwarding', () => {
  const dictionary: ImeDictionary = {
    words: ['DokuDongle'],
    shortcuts: { dd: 'DokuDongle' },
  }

  test.each([true, false, undefined])('forwards proofreading=%s through field wrappers', async proofreading => {
    const wrappers = [
      shallowMount(DodoInputSelect, { props: { modelValue: 'custom', label: 'Selection', options: ['known'], allowCustom: true, proofreading }, global: { renderStubDefaultSlot: true } }),
      shallowMount(DodoInputTextOptional, { props: { toggleLabel: 'Enabled', toggle: true, text: '', proofreading }, global: { renderStubDefaultSlot: true } }),
      shallowMount(DodoInputSelectOptional, { props: { toggleLabel: 'Enabled', toggle: true, text: '', options: ['known'], proofreading }, global: { renderStubDefaultSlot: true } }),
      shallowMount(DodoInputQuick, { props: { modelValue: '', label: 'Quick', icon: 'test-icon', placeholder: 'Quick input', proofreading }, global: { renderStubDefaultSlot: true } }),
    ]
    try {
      await wrappers[3].get('ion-item-stub').trigger('click')
      await flushPromises()
      for (const [index, wrapper] of wrappers.entries()) {
        expect(wrapper.getComponent(index === 2 ? DodoInputSelect : DodoInputText).props('proofreading')).toBe(proofreading)
      }
    } finally { wrappers.forEach(wrapper => wrapper.unmount()) }
  })

  test('forwards the dictionary from DodoInputSelect to its custom text input', async () => {
    const wrapper = shallowMount(DodoInputSelect, {
      props: {
        modelValue: 'custom value',
        label: 'Selection',
        options: ['known'],
        allowCustom: true,
        imeDictionary: dictionary,
      },
      global: { renderStubDefaultSlot: true },
    })
    await flushPromises()

    expect(wrapper.getComponent(DodoInputText).props('imeDictionary')).toEqual(dictionary)
  })

  test('forwards the dictionary from DodoInputSelectOptional to DodoInputSelect', () => {
    const wrapper = shallowMount(DodoInputSelectOptional, {
      props: {
        toggleLabel: 'Enabled',
        toggle: true,
        text: '',
        options: ['known'],
        imeDictionary: dictionary,
      },
      global: { renderStubDefaultSlot: true },
    })

    expect(wrapper.getComponent(DodoInputSelect).props('imeDictionary')).toEqual(dictionary)
  })

  test('forwards the dictionary from DodoInputTextOptional to DodoInputText', () => {
    const wrapper = shallowMount(DodoInputTextOptional, {
      props: {
        toggleLabel: 'Enabled',
        toggle: true,
        text: '',
        imeDictionary: dictionary,
      },
      global: { renderStubDefaultSlot: true },
    })

    expect(wrapper.getComponent(DodoInputText).props('imeDictionary')).toEqual(dictionary)
  })

  test('forwards the dictionary from DodoInputQuick to DodoInputText', async () => {
    const wrapper = shallowMount(DodoInputQuick, {
      props: {
        modelValue: '',
        label: 'Quick',
        icon: 'test-icon',
        placeholder: 'Quick input',
        imeDictionary: dictionary,
      },
      global: { renderStubDefaultSlot: true },
    })

    await wrapper.get('ion-item-stub').trigger('click')
    await nextTick()

    expect(wrapper.getComponent(DodoInputText).props('imeDictionary')).toEqual(dictionary)
  })
})
