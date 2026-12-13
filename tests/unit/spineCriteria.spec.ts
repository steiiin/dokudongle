import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import SampleSymptomsTrauma from '@/views/doku/sample/SampleSymptomsTrauma.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoInputToggleOptional from '@/components/inputs/DodoInputToggleOptional.vue'
import type { SpineCriterion } from '@/types/protocol/sample'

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

const ids: Record<SpineCriterion, string> = {
  hasObviousSevereInjury: 'symptom-spine-severe-injury',
  needPainTreatment: 'symptom-spine-pain',
  hasFallFromOver3m: 'symptom-spine-fall',
  hasSupraclavicularInjury: 'symptom-spine-supraclavicular',
  hasSevereThoracoabdominalInjury: 'symptom-spine-thoracoabdominal',
}
function mountSpine() {
  const wrapper = shallowMount(SampleSymptomsTrauma, { global: {
    renderStubDefaultSlot: true,
    stubs: { DodoInputToggleOptional: false, DodoExaminationItem: false, DodoInputToggle: false },
  } })
  const row = (key: SpineCriterion) => wrapper.findAllComponents(DodoInputToggleOptional).find(input => input.props('id') === ids[key])!
  const activate = (key: SpineCriterion) => row(key).get('.activate-examination').trigger('click')
  const deactivate = async (key: SpineCriterion) => {
    row(key).getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    await nextTick()
  }
  const selections = () => wrapper.findAllComponents(DodoInputSelect).map(input => input.props('label'))
  return { wrapper, row, activate, deactivate, selections }
}

describe('Spine criterion priorities', () => {
  test.each(Object.keys(ids) as SpineCriterion[])('shows immobilization and extrication for %s, including red criteria', async key => {
    const store = useDokuStore()
    const ui = mountSpine()
    expect(ui.selections()).toEqual([])
    await ui.activate(key)
    expect(store.doku.sampler.symptoms.trauma.spine[key]).toBe(true)
    expect(ui.row(key).findComponent(DodoInputToggle).exists()).toBe(true)
    expect(ui.selections()).toEqual(['Immobilisierung', 'Extraktion'])
    await ui.deactivate(key)
    expect(ui.row(key).find('.activate-examination').exists()).toBe(true)
    expect(ui.selections()).toEqual([])
  })

  test.each([
    ['hasObviousSevereInjury', 'needPainTreatment'],
    ['hasObviousSevereInjury', 'hasFallFromOver3m'],
    ['needPainTreatment', 'hasFallFromOver3m'],
    ['hasFallFromOver3m', 'hasSupraclavicularInjury'],
    ['hasSupraclavicularInjury', 'hasSevereThoracoabdominalInjury'],
  ] as const)('%s clears and hides %s, which stays off after the higher rule is disabled', async (higher, lower) => {
    const spine = useDokuStore().doku.sampler.symptoms.trauma.spine
    const ui = mountSpine()
    await ui.activate(lower)
    await ui.activate(higher)
    expect(spine[higher]).toBe(true)
    expect(spine[lower]).toBe(false)
    expect(ui.row(lower)).toBeUndefined()
    expect(ui.selections()).toEqual(['Immobilisierung', 'Extraktion'])
    await ui.deactivate(higher)
    expect(spine[lower]).toBe(false)
    expect(ui.row(lower).find('.activate-examination').exists()).toBe(true)
    expect(ui.selections()).toEqual([])
  })

  test('clears every lower criterion while retaining the documented methods and local STU findings', async () => {
    const store = useDokuStore()
    const spine = store.doku.sampler.symptoms.trauma.spine
    store.setStuSpineTenderness('neck', true)
    store.setStuSpineTenderness('back', true)
    spine.hasFallFromOver3m = true
    spine.hasSupraclavicularInjury = true
    spine.hasSevereThoracoabdominalInjury = true
    spine.usedImmo = 'Vakuummatratze/Headblock'
    spine.usedExtrication = 'achsengerechte Umlagerung'
    const ui = mountSpine()
    await ui.activate('hasObviousSevereInjury')
    expect([spine.needPainTreatment, spine.hasFallFromOver3m, spine.hasSupraclavicularInjury, spine.hasSevereThoracoabdominalInjury]).toEqual([false, false, false, false])
    expect(store.doku.stu.neck.tenderness.matches(true)).toBe(true)
    expect(store.doku.stu.back.tenderness.matches(true)).toBe(true)
    expect(ui.wrapper.findAllComponents(DodoInputSelect).map(input => input.props('modelValue'))).toEqual(['Vakuummatratze/Headblock', 'achsengerechte Umlagerung'])
    await ui.deactivate('hasObviousSevereInjury')
    expect(spine.usedImmo).toBe('Vakuummatratze/Headblock')
    expect(spine.usedExtrication).toBe('achsengerechte Umlagerung')
    expect(ui.selections()).toEqual([])
  })

  test.each(['neck', 'back'] as const)('also clears lower criteria when %s STU activates the pain criterion', region => {
    const store = useDokuStore()
    const spine = store.doku.sampler.symptoms.trauma.spine
    spine.hasFallFromOver3m = true
    spine.hasSupraclavicularInjury = true
    spine.hasSevereThoracoabdominalInjury = true
    store.setStuSpineTenderness(region, true)
    expect(spine.needPainTreatment).toBe(true)
    expect([spine.hasFallFromOver3m, spine.hasSupraclavicularInjury, spine.hasSevereThoracoabdominalInjury]).toEqual([false, false, false])
    store.setStuSpineTenderness(region, false)
    expect(spine.needPainTreatment).toBe(true)
    store.setSpineCriterion('hasObviousSevereInjury', true)
    expect(spine.needPainTreatment).toBe(false)
    store.setStuSpineTenderness(region, true)
    expect(spine.hasObviousSevereInjury).toBe(true)
    expect(spine.needPainTreatment).toBe(true)
  })

  test('does not normalize saved criteria just by opening the card', () => {
    const spine = useDokuStore().doku.sampler.symptoms.trauma.spine
    spine.hasObviousSevereInjury = true
    spine.needPainTreatment = true
    spine.hasFallFromOver3m = true
    const saved = JSON.stringify(spine)
    mountSpine()
    expect(JSON.stringify(spine)).toBe(saved)
  })

  test.each(['vigilance', 'neurology', 'age'] as const)('also shows the selections for an automatic %s criterion', cause => {
    const store = useDokuStore()
    if (cause === 'vigilance') Object.assign(store.doku.xabcDe.gcs, { a: 1, v: 1, m: 1 })
    else if (cause === 'neurology') store.doku.xabcDe.paresis.active = true
    else store.doku.ident.age.timespan = 70
    const ui = mountSpine()
    expect(ui.selections()).toEqual(['Immobilisierung', 'Extraktion'])
    expect(Object.keys(ids).map(key => store.doku.sampler.symptoms.trauma.spine[key as SpineCriterion])).toEqual([false, false, false, false, false])
  })
})
