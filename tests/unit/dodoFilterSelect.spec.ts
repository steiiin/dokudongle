import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import { afterEach, describe, expect, test } from 'vitest'
import DodoFilterSelect from '@/components/inputs/DodoFilterSelect.vue'
import DodoInputSelectChips from '@/components/inputs/DodoInputSelectChips.vue'
import type { OptionInput, SelectValue } from '@/components/inputs/DodoInputSelect.vue'

enableAutoUnmount(afterEach)

const mountFilter = (modelValue: SelectValue[] = ['a', 'b'], options: readonly (OptionInput | readonly OptionInput[])[] = [
  { value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' },
]) => shallowMount(DodoFilterSelect, {
  props: { modelValue, options, label: 'Kategorien' },
  global: { renderStubDefaultSlot: true, stubs: { DodoInputSelectChips: false } },
})
type Wrapper = ReturnType<typeof mountFilter>
const summary = (wrapper: Wrapper) => wrapper.get('.dd-input-select-chips__summary').text()
const chip = (wrapper: Wrapper, label: string) => {
  const match = wrapper.findAll('.dd-input-select-chips__chip').find(button => button.text() === label)
  if (!match) throw new Error(`Missing chip: ${label}`)
  return match
}
const acceptUpdate = async (wrapper: Wrapper) => {
  await wrapper.setProps({ modelValue: wrapper.emitted('update:modelValue')!.at(-1)![0] as SelectValue[] })
}

describe('DodoFilterSelect', () => {
  test('starts a specific selection from all categories, then toggles categories with selected counts', async () => {
    const wrapper = mountFilter(['a', 'b', 'c'], [
      { value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }, { value: 'c', label: 'Gamma' },
    ])
    expect(summary(wrapper)).toBe('Alle Anzeigen')
    await chip(wrapper, 'Alpha').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[['a']]])
    await acceptUpdate(wrapper)
    expect(summary(wrapper)).toBe('1 Ausgewählt')
    await chip(wrapper, 'Alpha').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect(chip(wrapper, 'Alpha').attributes('aria-pressed')).toBe('true')
    expect(summary(wrapper)).toBe('1 Ausgewählt')
    await chip(wrapper, 'Beta').trigger('click')
    await acceptUpdate(wrapper)
    expect(wrapper.props('modelValue')).toEqual(['a', 'b'])
    expect(summary(wrapper)).toBe('2 Ausgewählt')
    await chip(wrapper, 'Alpha').trigger('click')
    await acceptUpdate(wrapper)
    expect(wrapper.props('modelValue')).toEqual(['b'])
    expect(summary(wrapper)).toBe('1 Ausgewählt')
    await chip(wrapper, 'Alpha').trigger('click')
    await acceptUpdate(wrapper)
    await chip(wrapper, 'Gamma').trigger('click')
    await acceptUpdate(wrapper)
    expect(summary(wrapper)).toBe('Alle Anzeigen')
    await chip(wrapper, 'Beta').trigger('click')
    await acceptUpdate(wrapper)
    expect(wrapper.props('modelValue')).toEqual(['b'])
    expect(summary(wrapper)).toBe('1 Ausgewählt')
  })

  test('counts distinct available nonempty values across groups, preserving value types', async () => {
    const wrapper = mountFilter([0, 0, '', 'unknown'], [
      ['', { value: 0, label: 'Number zero' }, 'a'],
      [{ value: 0, label: 'Duplicate' }, { value: '0', label: 'String zero' }, { value: '', label: 'Empty' }],
    ])
    expect(summary(wrapper)).toBe('1 Ausgewählt')
    await chip(wrapper, 'Number zero').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await chip(wrapper, 'String zero').trigger('click')
    await acceptUpdate(wrapper)
    expect(summary(wrapper)).toBe('2 Ausgewählt')
    await chip(wrapper, 'Number zero').trigger('click')
    await acceptUpdate(wrapper)
    expect(wrapper.props('modelValue')).toEqual(['unknown', '0'])
    expect(summary(wrapper)).toBe('1 Ausgewählt')
    await wrapper.setProps({ modelValue: [0, '0', 'a', 'unknown', 'a'] })
    expect(summary(wrapper)).toBe('Alle Anzeigen')
    await chip(wrapper, 'Number zero').trigger('click')
    await acceptUpdate(wrapper)
    expect(wrapper.props('modelValue')).toEqual([0])
    expect(summary(wrapper)).toBe('1 Ausgewählt')
  })

  test('keeps a single available option selected and forwards presentation props', async () => {
    const wrapper = mountFilter(['a'], ['a'])
    await wrapper.setProps({ labelColor: 'primary', description: 'Choose categories', lines: 'none' })
    expect(wrapper.getComponent(DodoInputSelectChips).props()).toMatchObject({
      label: 'Kategorien', labelColor: 'primary', description: 'Choose categories', lines: 'none',
      requireSelection: true, allowCustom: false,
    })
    await chip(wrapper, 'a').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(summary(wrapper)).toBe('Alle Anzeigen')
    expect(chip(wrapper, 'a').attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('.dd-input-select-chips__custom').exists()).toBe(false)
  })

  test('leaves externally supplied selections and option changes to the caller', async () => {
    const wrapper = mountFilter([])
    expect(summary(wrapper)).toBe('0 Ausgewählt')
    await wrapper.setProps({ modelValue: ['unknown'], options: ['a'] })
    expect(summary(wrapper)).toBe('0 Ausgewählt')
    await wrapper.setProps({ options: [] })
    expect(summary(wrapper)).toBe('Alle Anzeigen')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await wrapper.setProps({ options: ['a'] })
    await chip(wrapper, 'a').trigger('click')
    await acceptUpdate(wrapper)
    expect(wrapper.props('modelValue')).toEqual(['unknown', 'a'])
    expect(summary(wrapper)).toBe('Alle Anzeigen')
  })
})
