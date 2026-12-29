import { shallowMount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { IonItem, IonModal } from '@ionic/vue'
import { describe, expect, test, vi } from 'vitest'
import DodoInputSelectChips from '@/components/inputs/DodoInputSelectChips.vue'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
import type { OptionInput, SelectValue } from '@/components/inputs/DodoInputSelect.vue'

const focus = vi.fn()
const TextStub = defineComponent({
  props: ['modelValue', 'label', 'placeholder', 'labelColor', 'imeDictionary', 'proofreading', 'assistContextId', 'suggestionSymbols'],
  emits: ['update:modelValue', 'leaved-empty'],
  setup(_, { expose }) { expose({ setFocus: focus }) },
  template: '<input />',
})

const mountSelect = (props: {
  modelValue?: SelectValue[]
  options?: readonly (OptionInput | readonly OptionInput[])[]
  allowCustom?: boolean
  customMode?: 'replace' | 'append'
  customOptionLabel?: string
  emptyLabel?: string
  requireSelection?: boolean
  closeOnSelectValues?: readonly SelectValue[]
  proofreading?: boolean
} = {}) => {
  const wrapper = shallowMount(DodoInputSelectChips, {
    props: {
      modelValue: [],
      label: 'Selection',
      options: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }],
      ...props,
    },
    global: { renderStubDefaultSlot: true, stubs: { DodoInputText: TextStub } },
  })
  return wrapper
}
type Wrapper = ReturnType<typeof mountSelect>
const chips = (wrapper: Wrapper) => wrapper.findAll('.dd-input-select-chips__chip')
const chip = (wrapper: Wrapper, label: string) => {
  const match = chips(wrapper).find(button => button.text() === label)
  if (!match) throw new Error(`Missing chip: ${label}`)
  return match
}
const model = (wrapper: Wrapper) => wrapper.emitted('update:modelValue')?.at(-1)?.[0] as SelectValue[]
const acceptUpdate = async (wrapper: Wrapper) => { await wrapper.setProps({ modelValue: model(wrapper) }) }
const edit = async (wrapper: Wrapper, value: string) => {
  wrapper.getComponent(DodoInputText).vm.$emit('update:modelValue', value)
  await nextTick()
  await acceptUpdate(wrapper)
}

describe('DodoInputSelectChips', () => {
  test.each([true, false, undefined])('forwards proofreading=%s to custom text', async proofreading => {
    const wrapper = mountSelect({ modelValue: ['custom'], allowCustom: true, proofreading })
    await nextTick()
    expect(wrapper.getComponent(DodoInputText).props('proofreading')).toBe(proofreading)
    wrapper.unmount()
  })

  test('closes only when adding a configured value and emits dismiss after restoring focus', async () => {
    const wrapper = mountSelect({ modelValue: ['a'], closeOnSelectValues: ['b'] })
    await wrapper.get('.dd-input-select-chips').trigger('click')
    await chip(wrapper, 'Beta').trigger('click')
    expect(model(wrapper)).toEqual(['a', 'b'])
    expect(wrapper.getComponent(IonModal).props('isOpen')).toBe(false)
    expect(wrapper.emitted('ionDismiss')).toBeUndefined()
    await acceptUpdate(wrapper)
    const trigger = wrapper.get('.dd-input-select-chips').element as HTMLButtonElement
    const restoreFocus = vi.spyOn(trigger, 'focus').mockImplementation(() => {
      expect(wrapper.emitted('ionDismiss')).toBeUndefined()
    })
    wrapper.getComponent(IonModal).vm.$emit('didDismiss')
    await nextTick()
    expect(restoreFocus).toHaveBeenCalledOnce()
    expect(wrapper.emitted('ionDismiss')).toHaveLength(1)
    await wrapper.get('.dd-input-select-chips').trigger('click')
    await chip(wrapper, 'Beta').trigger('click')
    expect(model(wrapper)).toEqual(['a'])
    expect(wrapper.getComponent(IonModal).props('isOpen')).toBe(true)
    await acceptUpdate(wrapper)
    await chip(wrapper, 'Alpha').trigger('click')
    await acceptUpdate(wrapper)
    await chip(wrapper, 'Alpha').trigger('click')
    expect(wrapper.getComponent(IonModal).props('isOpen')).toBe(true)
  })

  test('appends, edits and removes custom text while retaining toggleable presets after reopening', async () => {
    const wrapper = mountSelect({ modelValue: ['a'], allowCustom: true, customMode: 'append', customOptionLabel: 'Sonstige' })
    await wrapper.get('.dd-input-select-chips').trigger('click')
    await chip(wrapper, 'Sonstige').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Alpha, Sonstige')
    await edit(wrapper, 'custom')
    expect(model(wrapper)).toEqual(['a', 'custom'])
    await edit(wrapper, 'edited')
    expect(model(wrapper)).toEqual(['a', 'edited'])
    await wrapper.get('.dd-input-select-chips').trigger('click')
    expect(chip(wrapper, 'Alpha').attributes('aria-pressed')).toBe('true')
    await chip(wrapper, 'Beta').trigger('click')
    await acceptUpdate(wrapper)
    expect(model(wrapper)).toEqual(['a', 'edited', 'b'])
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('edited')
    await chip(wrapper, 'Alpha').trigger('click')
    await acceptUpdate(wrapper)
    expect(model(wrapper)).toEqual(['edited', 'b'])
    await edit(wrapper, '')
    wrapper.getComponent(DodoInputText).vm.$emit('leaved-empty')
    await nextTick()
    expect(model(wrapper)).toEqual(['b'])
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Beta')
  })

  test('restores append selections on remount and preserves presets when custom text collides', async () => {
    const wrapper = mountSelect({ modelValue: ['a', 'custom'], allowCustom: true, customMode: 'append' })
    expect(chip(wrapper, 'Alpha').attributes('aria-pressed')).toBe('true')
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('custom')
    await edit(wrapper, 'a')
    expect(model(wrapper)).toEqual(['a'])
    await edit(wrapper, 'new')
    expect(model(wrapper)).toEqual(['a', 'new'])
    await edit(wrapper, 'b')
    expect(model(wrapper)).toEqual(['a', 'b'])
    await chip(wrapper, 'Beta').trigger('click')
    await acceptUpdate(wrapper)
    expect(model(wrapper)).toEqual(['a'])
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
  })

  test.each([
    { options: ['a', 'b'], rows: [['a', 'b']] },
    { options: ['a', ['b', 'c']], rows: [['a'], ['b', 'c']] },
    { options: [['a', 'b'], ['c', 'd']], rows: [['a', 'b'], ['c', 'd']] },
    { options: ['a', 'b', ['c'], 'd', 'e'], rows: [['a', 'b'], ['c'], ['d', 'e']] },
    { options: [[], 'a', [], 'b', ['', 'a'], ['c']], rows: [['a'], ['b'], ['c']] },
  ])('preserves explicit row boundaries: $options', ({ options, rows }) => {
    const wrapper = mountSelect({ options })
    expect(wrapper.findAll('.dd-input-select-chips__row').map(row =>
      row.findAll('button').map(button => button.text()))).toEqual(rows)
  })

  test('deduplicates across rows using the first label and emits a flat selection', async () => {
    const options = Object.freeze([
      Object.freeze([{ value: 'a', label: 'First' }, 0]),
      Object.freeze([{ value: 'a', label: 'Duplicate' }, '0', 'b']),
    ])
    const wrapper = mountSelect({ options })
    expect(chips(wrapper).map(button => button.text())).toEqual(['First', '0', '0', 'b'])
    await chip(wrapper, 'b').trigger('click')
    await acceptUpdate(wrapper)
    await chip(wrapper, 'First').trigger('click')
    await acceptUpdate(wrapper)
    expect(model(wrapper)).toEqual(['b', 'a'])
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('b, First')
  })

  test('places the accessible custom action in its own row, including with no options', async () => {
    const wrapper = mountSelect({ options: [['a'], ['b']], allowCustom: true })
    const rows = wrapper.findAll('.dd-input-select-chips__row')
    expect(rows[0].find('.dd-input-select-chips__custom').exists()).toBe(false)
    expect(rows).toHaveLength(3)
    expect(rows[1].find('.dd-input-select-chips__custom').exists()).toBe(false)
    expect(rows[2].get('button:last-child').attributes('aria-label')).toBe('Eigenen Wert eingeben')
    await wrapper.setProps({ options: [[], ['']] })
    expect(wrapper.findAll('.dd-input-select-chips__row')).toHaveLength(1)
    expect(chips(wrapper)).toHaveLength(1)
    await wrapper.setProps({ allowCustom: false })
    expect(wrapper.findAll('.dd-input-select-chips__row')).toHaveLength(0)
  })

  test.each([false, true])('Übernehmen only closes the dialog (allowCustom=%s)', async allowCustom => {
    const wrapper = mountSelect({ allowCustom })
    await wrapper.get('.dd-input-select-chips').trigger('click')
    await chip(wrapper, 'Alpha').trigger('click')
    await acceptUpdate(wrapper)
    const updates = wrapper.emitted('update:modelValue')?.length
    const save = wrapper.get('.dd-input-select-chips__apply')
    expect(save.text()).toBe('Übernehmen')
    await save.trigger('click')
    expect(wrapper.getComponent(IonModal).props('isOpen')).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toHaveLength(updates!)
    expect(model(wrapper)).toEqual(['a'])
  })

  test('toggles immediately in selection order without mutating the model or closing', async () => {
    const original: SelectValue[] = ['b']
    Object.freeze(original)
    const wrapper = mountSelect({ modelValue: original })
    await wrapper.get('.dd-input-select-chips').trigger('click')
    const dialog = wrapper.getComponent(IonModal)
    expect(dialog.props('isOpen')).toBe(true)
    expect(dialog.props('backdropDismiss')).toBe(true)
    expect(dialog.attributes('aria-label')).toBe('Selection')
    expect(chip(wrapper, 'Beta').attributes('aria-pressed')).toBe('true')
    await chip(wrapper, 'Alpha').trigger('click')
    expect(model(wrapper)).toEqual(['b', 'a'])
    expect(model(wrapper)).not.toBe(original)
    await acceptUpdate(wrapper)
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Beta, Alpha')
    await chip(wrapper, 'Beta').trigger('click')
    expect(model(wrapper)).toEqual(['a'])
    expect(original).toEqual(['b'])
    expect(dialog.props('isOpen')).toBe(true)
  })

  test('deduplicates options and emitted values while distinguishing numbers and strings', async () => {
    const wrapper = mountSelect({ modelValue: [0, 0], options: [0, '0', 0, '__custom'] })
    expect(chips(wrapper)).toHaveLength(3)
    expect(chips(wrapper).map(button => button.attributes('aria-pressed'))).toEqual(['true', 'false', 'false'])
    await chips(wrapper)[1].trigger('click')
    expect(model(wrapper)).toEqual([0, '0'])
    await acceptUpdate(wrapper)
    await chip(wrapper, '__custom').trigger('click')
    expect(model(wrapper)).toEqual([0, '0', '__custom'])
  })

  test.each([undefined, false])('allows clearing the last value by default (requireSelection=%s)', async requireSelection => {
    const wrapper = mountSelect({ modelValue: ['a'], options: ['', 'a'], requireSelection })
    expect(chips(wrapper).map(button => button.text())).toEqual(['a'])
    await chip(wrapper, 'a').trigger('click')
    expect(model(wrapper)).toEqual([])
    await acceptUpdate(wrapper)
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Keiner')
    expect(chip(wrapper, 'a').attributes('aria-pressed')).toBe('false')
    await wrapper.setProps({ options: [{ value: '', label: 'Empty' }] })
    expect(chips(wrapper)).toHaveLength(0)
    await wrapper.setProps({ options: [] })
    expect(chips(wrapper)).toHaveLength(0)
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Keiner')
    await wrapper.setProps({ emptyLabel: 'Nicht ausgewählt' })
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Nicht ausgewählt')
    await wrapper.setProps({ emptyLabel: '' })
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('')
  })

  test.each([{ options: ['a'] }, { options: ['a', 'b'] }])('keeps the final chip selected when required (options=$options)', async ({ options }) => {
    const wrapper = mountSelect({ modelValue: ['a', 'a', ''], options, requireSelection: true })
    const finalChip = chip(wrapper, 'a')
    await finalChip.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(finalChip.attributes('aria-pressed')).toBe('true')
    expect(finalChip.attributes('disabled')).toBeUndefined()
    expect(finalChip.attributes('aria-disabled')).toBeUndefined()
    expect((finalChip.element as HTMLButtonElement).tabIndex).toBe(0)
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('a')
  })

  test('uses semantic buttons and synchronizes dismissal without updating the model', async () => {
    const wrapper = mountSelect()
    const trigger = wrapper.get('button.dd-input-select-chips')
    expect(trigger.attributes('type')).toBe('button')
    expect(trigger.attributes('aria-haspopup')).toBe('dialog')
    expect(chips(wrapper).every(button => button.element.tagName === 'BUTTON' && button.attributes('type') === 'button')).toBe(true)
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    wrapper.getComponent(IonModal).vm.$emit('didDismiss')
    await nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test.each(['backdrop', 'confirm'])('retains selections after %s dismissal and reopening', async role => {
    const wrapper = mountSelect()
    await wrapper.setProps({ description: 'Choose multiple values' })
    expect(wrapper.get('.dd-input-select-chips__heading h2').text()).toBe('Selection')
    expect(wrapper.get('.dd-input-select-chips__heading p').text()).toBe('Choose multiple values')
    await wrapper.get('.dd-input-select-chips').trigger('click')
    await chip(wrapper, 'Alpha').trigger('click')
    await acceptUpdate(wrapper)
    await chip(wrapper, 'Beta').trigger('click')
    await acceptUpdate(wrapper)
    const updates = wrapper.emitted('update:modelValue')?.length
    if (role === 'confirm') await wrapper.get('.dd-input-select-chips__apply').trigger('click')
    wrapper.getComponent(IonModal).vm.$emit('didDismiss', { detail: { role } })
    await nextTick()
    expect(wrapper.getComponent(IonModal).props('isOpen')).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toHaveLength(updates!)
    expect(model(wrapper)).toEqual(['a', 'b'])
    await wrapper.get('.dd-input-select-chips').trigger('click')
    expect(wrapper.getComponent(IonModal).props('isOpen')).toBe(true)
    expect(chip(wrapper, 'Alpha').attributes('aria-pressed')).toBe('true')
    expect(chip(wrapper, 'Beta').attributes('aria-pressed')).toBe('true')
    await wrapper.setProps({ description: undefined })
    expect(wrapper.find('.dd-input-select-chips__heading p').exists()).toBe(false)
  })

  test('opens and focuses one custom input after dismissal and forwards input props', async () => {
    focus.mockClear()
    const wrapper = mountSelect({ modelValue: ['a'], allowCustom: true })
    await wrapper.setProps({ customLabel: 'Details', customPlaceholder: 'Type here', labelColor: 'warning', assistContextId: 'example', suggestionSymbols: ['+'], lines: 'inset', description: 'Choose values' })
    await wrapper.get('.dd-input-select-chips').trigger('click')
    const customRow = wrapper.get('.dd-input-select-chips__custom')
    expect(customRow.element.tagName).toBe('BUTTON')
    expect(customRow.attributes('aria-label')).toBe('Eigenen Wert eingeben')
    await customRow.trigger('click')
    expect(model(wrapper)).toEqual([])
    await acceptUpdate(wrapper)
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Andere')
    expect(wrapper.getComponent(IonModal).props('isOpen')).toBe(false)
    expect(wrapper.find('.dd-input-select-chips__custom').exists()).toBe(false)
    expect(focus).not.toHaveBeenCalled()
    const input = wrapper.getComponent(DodoInputText)
    expect(input.props()).toMatchObject({ modelValue: '', label: '↳ Details', placeholder: 'Type here', labelColor: 'warning', assistContextId: 'example', suggestionSymbols: ['+'] })
    expect(wrapper.findAllComponents(IonItem).slice(0, 2).map(item => item.props('lines'))).toEqual(['none', 'inset'])
    wrapper.getComponent(IonModal).vm.$emit('didDismiss')
    await nextTick()
    expect(focus).toHaveBeenCalledOnce()
    await edit(wrapper, 'custom')
    expect(model(wrapper)).toEqual(['custom'])
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Andere')
    await edit(wrapper, 'edited')
    expect(model(wrapper)).toEqual(['edited'])
    await wrapper.get('.dd-input-select-chips').trigger('click')
    expect(wrapper.find('.dd-input-select-chips__custom').exists()).toBe(false)
    await chip(wrapper, 'Beta').trigger('click')
    await acceptUpdate(wrapper)
    expect(model(wrapper)).toEqual(['b'])
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
    expect(wrapper.find('.dd-input-select-chips__custom').exists()).toBe(true)
    expect(wrapper.getComponent(IonModal).props('isOpen')).toBe(true)
    await chip(wrapper, 'Alpha').trigger('click')
    await acceptUpdate(wrapper)
    expect(model(wrapper)).toEqual(['b', 'a'])
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Beta, Alpha')
  })

  test('keeps a cleared draft editable, then hides it on empty blur', async () => {
    const wrapper = mountSelect({ modelValue: ['a', 'custom'], allowCustom: true })
    await edit(wrapper, '')
    expect(model(wrapper)).toEqual(['a'])
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('')
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Alpha, Andere')
    await edit(wrapper, 'again')
    expect(model(wrapper)).toEqual(['a', 'again'])
    await edit(wrapper, '')
    wrapper.getComponent(DodoInputText).vm.$emit('leaved-empty')
    await nextTick()
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
    expect(model(wrapper)).toEqual(['a'])
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Alpha')
  })

  test('handles DodoInputText whitespace blur before its final trim update', async () => {
    const wrapper = mountSelect({ modelValue: ['a', 'custom'], allowCustom: true })
    await edit(wrapper, '   ')
    const input = wrapper.getComponent(DodoInputText)
    input.vm.$emit('leaved-empty')
    input.vm.$emit('update:modelValue', '')
    await acceptUpdate(wrapper)
    expect(model(wrapper)).toEqual(['a'])
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
  })

  test('does not take ownership of an already selected value when custom text collides', async () => {
    const wrapper = mountSelect({ modelValue: ['a', 'custom'], allowCustom: true })
    await edit(wrapper, 'a')
    expect(model(wrapper)).toEqual(['a'])
    await edit(wrapper, 'new')
    expect(model(wrapper)).toEqual(['a', 'new'])
    await edit(wrapper, 'a')
    await chip(wrapper, 'Alpha').trigger('click')
    expect(model(wrapper)).toEqual(['a'])
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
  })

  test('rehydrates external values and options without emitting or dropping unknown values', async () => {
    const wrapper = mountSelect({ modelValue: ['a', 'legacy', 42], allowCustom: true })
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('legacy')
    expect(chip(wrapper, '42').exists()).toBe(true)
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Alpha, Andere, 42')
    await wrapper.setProps({ options: ['a', 'legacy', 42] })
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
    await wrapper.setProps({ options: ['a'], modelValue: ['a', 'external'] })
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('external')
    await wrapper.setProps({ allowCustom: false })
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
    expect(chip(wrapper, 'external').attributes('aria-pressed')).toBe('true')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await chip(wrapper, 'external').trigger('click')
    expect(model(wrapper)).toEqual(['a'])
    await wrapper.setProps({ modelValue: [], allowCustom: true })
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
  })

  test('shows Andere for custom-only selections and the empty label after deselection', async () => {
    const wrapper = mountSelect({ modelValue: ['custom'], allowCustom: true })
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Andere')
    await wrapper.setProps({ labelColor: '#123456' })
    expect(wrapper.get('.dd-input-select-chips__label > span').attributes('style')).toContain('rgb(18, 52, 86)')
    await edit(wrapper, '')
    wrapper.getComponent(DodoInputText).vm.$emit('leaved-empty')
    await nextTick()
    expect(model(wrapper)).toEqual([])
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Keiner')
    await wrapper.get('.dd-input-select-chips__custom').trigger('click')
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Andere')
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('')
  })

  test('selects a preset matching custom text instead of toggling it off', async () => {
    const wrapper = mountSelect({ allowCustom: true })
    await wrapper.get('.dd-input-select-chips__custom').trigger('click')
    await edit(wrapper, 'a')
    expect(model(wrapper)).toEqual(['a'])
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Andere')
    expect(chip(wrapper, 'Alpha').attributes('aria-pressed')).toBe('false')
    await chip(wrapper, 'Alpha').trigger('click')
    expect(model(wrapper)).toEqual(['a'])
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
    expect(chip(wrapper, 'Alpha').attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Alpha')
  })

  test('preserves custom mode when parent renders recreate inline options', async () => {
    const options = () => [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }]
    const wrapper = mountSelect({ modelValue: ['a'], options: options(), allowCustom: true })
    await wrapper.get('.dd-input-select-chips__custom').trigger('click')
    await wrapper.setProps({ modelValue: model(wrapper), options: options() })
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('')
    await wrapper.setProps({ options: options() })
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(true)
    wrapper.getComponent(DodoInputText).vm.$emit('update:modelValue', 'a')
    await wrapper.setProps({ modelValue: model(wrapper), options: options() })
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('a')
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Andere')
    await wrapper.setProps({ options: [{ value: 'a', label: 'Changed' }] })
    expect(wrapper.findComponent(DodoInputText).exists()).toBe(false)
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Changed')
  })
})
