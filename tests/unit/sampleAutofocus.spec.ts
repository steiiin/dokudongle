import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, nextTick } from 'vue'
import { IonModal, IonSelect } from '@ionic/vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoInputSelectChips from '@/components/inputs/DodoInputSelectChips.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'
import DodoMedInput from '@/components/inputs/DodoMedInput.vue'
import SampleRepresentationCard from '@/views/doku/sample/SampleRepresentationCard.vue'
import SampleMedicationsCard from '@/views/doku/sample/SampleMedicationsCard.vue'
import SampleAllergiesCard from '@/views/doku/sample/SampleAllergiesCard.vue'
import { SampleMedicationItem } from '@/types/protocol/sample'
import { useDokuStore } from '@/store/doku'

const focus = vi.fn()
const TextStub = defineComponent({
  props: ['modelValue', 'label', 'placeholder'],
  setup(props, { expose }) {
    expose({ setFocus: () => focus(props.label || props.placeholder) })
  },
  template: '<input />',
})
const global = { renderStubDefaultSlot: true, stubs: { DodoInputText: TextStub } }
enableAutoUnmount(afterEach)
beforeEach(() => {
  setActivePinia(createPinia())
  focus.mockClear()
})

describe('SAMPLE autofocus lifecycle', () => {
  test('focuses other restrictions only after dismissing a new selection', async () => {
    const representation = useDokuStore().doku.sampler.representation
    representation.setDirectiveStatus('Vorhanden')
    representation.setRestrictions(['Keine Reanimation'])
    const wrapper = shallowMount(SampleRepresentationCard, { global })
    const chips = wrapper.getComponent(DodoInputSelectChips)
    expect(chips.props('closeOnSelectValues')).toEqual(['Andere'])
    chips.vm.$emit('update:modelValue', ['Keine Reanimation', 'Andere'])
    await nextTick()
    expect(focus).not.toHaveBeenCalled()
    chips.vm.$emit('ionDismiss')
    await nextTick()
    expect(focus).toHaveBeenCalledExactlyOnceWith('↳ Andere')
    expect(representation.advanceDirective.restrictions).toEqual(['Keine Reanimation', 'Andere'])
    focus.mockClear()
    chips.vm.$emit('ionDismiss')
    chips.vm.$emit('update:modelValue', ['Keine Reanimation'])
    chips.vm.$emit('ionDismiss')
    await nextTick()
    expect(focus).not.toHaveBeenCalled()
  })

  test('focuses everyday medication on user selection after dismiss, not on model initialization', async () => {
    const medication = useDokuStore().doku.sampler.medication
    const wrapper = shallowMount(SampleMedicationsCard, { global })
    const select = wrapper.findAllComponents(IonSelect).find(select => select.props('label') === 'Medikamente')!
    medication.level = 'minor'
    await nextTick()
    select.vm.$emit('ionDismiss')
    await nextTick()
    expect(focus).not.toHaveBeenCalled()
    select.vm.$emit('ionChange', { detail: { value: 'minor' } })
    expect(focus).not.toHaveBeenCalled()
    select.vm.$emit('ionDismiss')
    await nextTick()
    expect(focus).toHaveBeenCalledExactlyOnceWith('Einnahme von:')
    focus.mockClear()
    select.vm.$emit('ionDismiss')
    await nextTick()
    expect(focus).not.toHaveBeenCalled()
  })

  test.each(['minor', 'major'])('focuses allergy input after dismiss for %s', async level => {
    const wrapper = shallowMount(SampleAllergiesCard, { global })
    const select = wrapper.getComponent(DodoInputSelect)
    select.vm.$emit('update:modelValue', level)
    await nextTick()
    expect(focus).not.toHaveBeenCalled()
    select.vm.$emit('ionDismiss')
    await nextTick()
    expect(focus).toHaveBeenCalledExactlyOnceWith('↳ Welche:')
    focus.mockClear()
    select.vm.$emit('update:modelValue', '')
    select.vm.$emit('ionDismiss')
    await nextTick()
    expect(focus).not.toHaveBeenCalled()
  })

  test.each(['Exakte Angabe', 'Ungefähr'])('focuses the name after presenting %s and ignores cancelled opens', async label => {
    const wrapper = shallowMount(DodoMedInput, { props: { modelValue: [] }, global })
    const add = wrapper.findAll('ion-button-stub').find(button => button.text() === label)!
    const modal = wrapper.getComponent(IonModal)
    await add.trigger('click')
    expect(focus).not.toHaveBeenCalled()
    modal.vm.$emit('didPresent')
    await nextTick()
    expect(focus).toHaveBeenCalledExactlyOnceWith('z.B. ASS')
    focus.mockClear()
    modal.vm.$emit('willDismiss')
    modal.vm.$emit('didPresent')
    await nextTick()
    expect(focus).not.toHaveBeenCalled()
  })

  test('preserves custom times when editing and focuses them only on user toggling', async () => {
    const item = new SampleMedicationItem({ Name: 'ASS', isRegularly: false, TimesCustom: '2x/Monat' })
    const wrapper = shallowMount(DodoMedInput, { props: { modelValue: [item] }, global })
    await wrapper.findAll('ion-item-stub').find(row => row.text().includes('ASS'))!.trigger('click')
    const modal = wrapper.getComponent(IonModal)
    modal.vm.$emit('didPresent')
    await nextTick()
    expect(focus).not.toHaveBeenCalled()
    expect(wrapper.findAllComponents(DodoInputText).at(-1)!.props('modelValue')).toBe('2x/Monat')
    const toggle = wrapper.getComponent(DodoInputToggle)
    toggle.vm.$emit('update:modelValue', true)
    await nextTick()
    toggle.vm.$emit('update:modelValue', false)
    await nextTick()
    expect(focus).toHaveBeenCalledExactlyOnceWith('Einnahmezeiten: ')
    focus.mockClear()
    toggle.vm.$emit('update:modelValue', true)
    await nextTick()
    toggle.vm.$emit('update:modelValue', false)
    modal.vm.$emit('willDismiss')
    await nextTick()
    expect(focus).not.toHaveBeenCalled()
    expect(item.TimesCustom).toBe('2x/Monat')
  })
})
