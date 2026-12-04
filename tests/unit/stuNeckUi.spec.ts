import { enableAutoUnmount, shallowMount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import { AssessedValue } from '@/types/protocol/input'
import StuNeck from '@/views/doku/stu/StuNeck.vue'
import StuCard from '@/views/doku/stu/StuCard.vue'
import StuBoolean from '@/components/stu/StuBoolean.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoInputSelectChips from '@/components/inputs/DodoInputSelectChips.vue'
import DodoExaminationItem from '@/components/examination/DodoExaminationItem.vue'
import DodoToggleChip from '@/components/inputs/DodoToggleChip.vue'
import SampleSymptomsTrauma from '@/views/doku/sample/SampleSymptomsTrauma.vue'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1, appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(),
  loadProtocolAuditEntries: vi.fn().mockResolvedValue([]), loadTemporaryProtocolState: vi.fn(),
  removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))

enableAutoUnmount(afterEach)
beforeEach(() => {
  setActivePinia(createPinia())
  const store = useDokuStore()
  store.doku.ident.age.timespan = 35
  store.setFlavor('trauma', true)
})

const global = {
  renderStubDefaultSlot: true,
  stubs: { StuNeck: false, StuBoolean: false, DodoInputToggle: false, DodoInputToggleOptional: false, DodoInputSelectChips: false, DodoExaminationItem: false },
}
function toggle(wrapper: VueWrapper, id: string) {
  return wrapper.findAllComponents(DodoInputToggle).find(input => input.vm.$attrs.id === id)!
}
function neckFindings(store: ReturnType<typeof useDokuStore>) {
  return {
    'stu-neck-tenderness': store.doku.stu.neck.tenderness,
    'stu-neck-deformity': store.doku.stu.neck.deformity,
    'stu-jugular': store.doku.xaBcde.jugularVenousDistension,
    'stu-trachea': store.doku.xAbcde.trachealDeviation,
  }
}

describe('Direct Hals/HWS findings', () => {
  test.each(['examined', 'unexamined', 'unassessable'] as const)('shows all controls without changing saved %s findings on mount', status => {
    const store = useDokuStore()
    store.doku.stu.regions.neck = status
    for (const finding of Object.values(neckFindings(store))) {
      finding.assessed = false
      finding.value = true
    }
    store.doku.stu.neck.tenderness.assessed = true
    const before = JSON.stringify(store.doku)
    const card = shallowMount(StuCard, { global })
    const neck = card.get('[data-stu-region="neck"]')
    expect(neck.findAllComponents(DodoInputToggle).map((input: VueWrapper) => input.vm.$attrs.id)).toEqual(Object.keys(neckFindings(store)))
    expect(neck.findComponent(DodoInputSelect).exists()).toBe(false)
    expect(neck.getComponent(DodoInputSelectChips).props('label')).toBe('Hautemphysem')
    expect(neck.findComponent(DodoExaminationItem).exists()).toBe(false)
    expect(neck.find('.activate-examination, .remove-examination').exists()).toBe(false)
    for (const input of neck.findAllComponents(DodoInputToggle)) expect(input.props('disabled')).toBe(false)
    expect(toggle(card, 'stu-neck-tenderness').props('modelValue')).toBe(true)
    expect(toggle(card, 'stu-neck-deformity').props('modelValue')).toBe(false)
    expect(JSON.stringify(store.doku)).toBe(before)
    expect(store.doku.sampler.symptoms.trauma.spine.needPainTreatment).toBe(false)
  })

  test.each(['stu-neck-tenderness', 'stu-neck-deformity', 'stu-jugular', 'stu-trachea'] as const)('assesses %s and the neck only on user changes', async id => {
    const store = useDokuStore()
    const finding = neckFindings(store)[id]
    finding.assessed = false
    store.doku.stu.regions.neck = 'unexamined'
    const wrapper = shallowMount(StuNeck, { global })
    toggle(wrapper, id).vm.$emit('update:modelValue', true)
    await nextTick()
    expect(finding.matches(true)).toBe(true)
    expect(store.doku.stu.regions.neck).toBe('examined')
    expect(store.doku.sampler.symptoms.trauma.spine.needPainTreatment).toBe(id === 'stu-neck-tenderness')
    toggle(wrapper, id).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(finding.matches(false)).toBe(true)
    expect(toggle(wrapper, id).props('disabled')).toBe(false)
  })

  test('enables the spine symptom without clearing it or copying symptom edits back to STU', async () => {
    const store = useDokuStore()
    const neck = shallowMount(StuNeck, { global })
    const symptoms = shallowMount(SampleSymptomsTrauma, { global })
    const symptom = () => symptoms.findAllComponents(DodoInputToggle).find(input => input.text().includes('Wirbelsäulenschmerz'))!
    toggle(neck, 'stu-neck-tenderness').vm.$emit('update:modelValue', true)
    await nextTick()
    expect(symptom().props('modelValue')).toBe(true)
    expect(store.doku.sampler.symptoms.trauma.spine.immoState.title).toBe('Immo-Ampel Rot')
    expect(store.stuResult.regions.neck.summary).toContain('lokaler Druckschmerz (NRS ≥ 5)')
    expect(store.generatedProtocol).toContain('ImmoAmpel Rot - starker Wirbelsäulenschmerz')

    symptom().vm.$emit('update:modelValue', false)
    await nextTick()
    expect(store.doku.stu.neck.tenderness.matches(true)).toBe(true)
    expect(store.doku.sampler.symptoms.trauma.spine.needPainTreatment).toBe(false)
    toggle(neck, 'stu-neck-tenderness').vm.$emit('update:modelValue', false)
    toggle(neck, 'stu-neck-tenderness').vm.$emit('update:modelValue', true)
    await nextTick()
    expect(symptom().props('modelValue')).toBe(true)
    toggle(neck, 'stu-neck-tenderness').vm.$emit('update:modelValue', false)
    await nextTick()
    expect(symptom().props('modelValue')).toBe(true)
    expect(store.stuResult.regions.neck.text).toContain('kein lokaler Druckschmerz mit NRS ≥ 5')
  })

  test('combines emphysema with its locations and reports the shared finding only once', async () => {
    const store = useDokuStore()
    store.doku.xaBcde.emphysema.assessed = false
    store.doku.stu.regions.neck = 'unexamined'
    const wrapper = shallowMount(StuNeck, { global })
    const select = wrapper.getComponent(DodoInputSelectChips)
    const chip = (label: string) => select.findAll('.dd-input-select-chips__chip').find(button => button.text() === label)!
    expect(select.findAll('.dd-input-select-chips__chip').map(button => button.text())).toEqual(['Hals', 'Thorax'])
    await select.get('.dd-input-select-chips').trigger('click')
    expect(store.doku.xaBcde.emphysema.assessed).toBe(false)
    expect(store.doku.stu.regions.neck).toBe('unexamined')
    await chip('Hals').trigger('click')
    expect(store.doku.xaBcde.emphysema.matches(true)).toBe(true)
    expect(store.doku.stu.regions.neck).toBe('examined')
    await chip('Thorax').trigger('click')
    expect(store.doku.stu.emphysemaLocations).toEqual(['neck', 'thorax'])
    expect(store.generatedProtocol.match(/Hautemphysem/g)).toHaveLength(1)
    expect(store.generatedProtocol).toContain('Hautemphysem (Hals/Thorax)')
    store.doku.stu.regions.neck = 'unassessable'
    await chip('Hals').trigger('click')
    expect(store.doku.stu.regions.neck).toBe('examined')
    expect(store.doku.stu.emphysemaLocations).toEqual(['thorax'])
    expect(store.generatedProtocol).toContain('Hautemphysem (Thorax)')
    await chip('Thorax').trigger('click')
    expect(store.doku.xaBcde.emphysema.matches(false)).toBe(true)
    expect(store.doku.stu.emphysemaLocations).toEqual([])
    expect(select.get('[aria-live="polite"]').text()).toBe('Nein')
    expect(store.generatedProtocol).toContain('kein Hautemphysem')
  })

  test.each([
    { assessed: true, value: true, locations: [], selected: [] },
    { assessed: true, value: true, locations: ['neck', 'thorax'], selected: ['neck', 'thorax'] },
    { assessed: true, value: false, locations: ['thorax'], selected: [] },
    { assessed: false, value: true, locations: ['neck'], selected: [] },
  ])('preserves stored emphysema on mount and opening: $assessed/$value/$locations', async ({ assessed, value, locations, selected }) => {
    const store = useDokuStore()
    Object.assign(store.doku.xaBcde.emphysema, { assessed, value })
    store.doku.stu.emphysemaLocations = locations as ('neck' | 'thorax')[]
    const before = JSON.stringify(store.doku)
    const wrapper = shallowMount(StuNeck, { global })
    const select = wrapper.getComponent(DodoInputSelectChips)
    expect(select.props('modelValue')).toEqual(selected)
    await select.get('.dd-input-select-chips').trigger('click')
    await select.get('.dd-input-select-chips__apply').trigger('click')
    expect(JSON.stringify(store.doku)).toBe(before)
  })
})

describe('User changes to optional back findings', () => {
  test('emits explicit new assessment and value only on user interaction', async () => {
    const finding = AssessedValue.unassessed(true)
    const wrapper = shallowMount(StuBoolean, { props: { id: 'test-finding', label: 'Befund', finding }, global })
    expect(wrapper.emitted('user-change')).toBeUndefined()
    await wrapper.get('.activate-examination').trigger('click')
    expect(wrapper.emitted('user-change')).toEqual([[{ assessed: true, value: true }]])
    wrapper.getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(wrapper.emitted('user-change')?.at(-1)).toEqual([{ assessed: true, value: false }])
    await wrapper.get('.remove-examination').trigger('click')
    expect(wrapper.emitted('user-change')?.at(-1)).toEqual([{ assessed: false, value: false }])
  })

  test('couples positive back pain and reactivation while preserving removal and height selections', async () => {
    const store = useDokuStore()
    const spine = store.doku.sampler.symptoms.trauma.spine
    const wrapper = shallowMount(StuCard, { global })
    const back = wrapper.get('[data-stu-region="back"]')
    const pain = wrapper.findAllComponents(StuBoolean).find(input => input.props('id') === 'stu-back-tenderness')!
    expect(pain.props('label')).toBe('Lokaler Druckschmerz (NRS ≥ 5)')
    pain.getComponent(DodoInputToggle).vm.$emit('update:modelValue', true)
    await nextTick()
    const level = back.findAllComponents(DodoToggleChip).find((chip: VueWrapper) => chip.text() === 'LWS')!
    level.vm.$emit('update:modelValue', true)
    await nextTick()
    expect(spine.needPainTreatment).toBe(true)
    expect(spine.immoState.title).toBe('Immo-Ampel Rot')
    expect(store.stuResult.regions.back.summary).toContain('lokaler Druckschmerz (NRS ≥ 5) (LWS)')

    pain.getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(spine.needPainTreatment).toBe(true)
    expect(store.stuResult.regions.back.text).toContain('kein lokaler Druckschmerz mit NRS ≥ 5')
    pain.getComponent(DodoInputToggle).vm.$emit('update:modelValue', true)
    await nextTick()
    await pain.get('.remove-examination').trigger('click')
    expect(store.doku.stu.back.tenderness.assessed).toBe(false)
    expect(store.doku.stu.back.tenderness.value).toBe(true)
    expect(spine.needPainTreatment).toBe(true)
    spine.needPainTreatment = false
    await nextTick()
    expect(store.doku.stu.back.tenderness.value).toBe(true)
    await pain.get('.activate-examination').trigger('click')
    expect(spine.needPainTreatment).toBe(true)
    expect(store.stuResult.regions.back.summary).toContain('lokaler Druckschmerz (NRS ≥ 5) (LWS)')

    spine.needPainTreatment = false
    pain.getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    await nextTick()
    await pain.get('.remove-examination').trigger('click')
    await pain.get('.activate-examination').trigger('click')
    expect(spine.needPainTreatment).toBe(false)
    const guarding = wrapper.findAllComponents(StuBoolean).find(input => input.props('id') === 'stu-back-guarding')!
    guarding.getComponent(DodoInputToggle).vm.$emit('update:modelValue', true)
    await nextTick()
    expect(spine.needPainTreatment).toBe(false)
  })
})
