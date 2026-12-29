import { createPinia, setActivePinia } from 'pinia'
import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import { loadDokuState, saveDokuState } from '@/store/persistence'
import { AssessedValue } from '@/types/protocol/input'
import { ProtocolVerbosity } from '@/types/protocol'
import { sharedStuFindings } from '@/types/protocol/stu'
import StuNeck from '@/views/doku/stu/StuNeck.vue'
import AbcdeAirwayCard from '@/views/doku/abcde/AbcdeAirwayCard.vue'
import AbcdeBreathingCard from '@/views/doku/abcde/AbcdeBreathingCard.vue'
import DodoExaminationItem from '@/components/examination/DodoExaminationItem.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'
import DodoInputSelectChips from '@/components/inputs/DodoInputSelectChips.vue'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1, appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(),
  loadProtocolAuditEntries: vi.fn().mockResolvedValue([]), loadTemporaryProtocolState: vi.fn(),
  removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))

enableAutoUnmount(afterEach)
beforeEach(() => {
  setActivePinia(createPinia())
  vi.clearAllMocks()
  vi.mocked(loadDokuState).mockResolvedValue(null)
})

const keys = ['trachealDeviation', 'jugularVenousDistension', 'emphysema'] as const
const global = { renderStubDefaultSlot: true }
function setup() {
  const store = useDokuStore()
  store.doku.ident.age.timespan = 35
  return store
}
function expectAssessments(store: ReturnType<typeof setup>, assessed: boolean) {
  for (const finding of Object.values(sharedStuFindings(store.doku))) {
    expect(finding).toEqual(new AssessedValue(assessed, false))
  }
}

describe('Trauma-owned shared assessments', () => {
  test.each([ProtocolVerbosity.LOW, ProtocolVerbosity.NORMAL, ProtocolVerbosity.HIGH])(
    'removes automatic negatives from state and output across repeated cycles at verbosity %s', verbosity => {
      const store = setup()
      const context = store.context
      vi.spyOn(store, 'context', 'get').mockImplementation(() => ({
        ...context, isTrauma: store.doku.flavors.trauma, verbosity,
      }))
      expectAssessments(store, false)
      store.doku.stu.regions.back = 'unassessable'
      for (let cycle = 0; cycle < 3; cycle++) {
        store.setFlavor('trauma', true)
        expectAssessments(store, true)
        store.setFlavor('trauma', false)
        expectAssessments(store, false)
        expect(store.generatedProtocol).not.toMatch(/Trachealverschiebung|Halsvenenstauung|subkutanes Emphysem/)
        expect(store.doku.stu.regions.back).toBe('unassessable')
      }
    },
  )

  test.each([false, true])('preserves pre-existing assessed findings with value=%s', value => {
    const store = setup()
    for (const finding of Object.values(sharedStuFindings(store.doku))) {
      Object.assign(finding, { assessed: true, value })
    }
    store.setFlavor('trauma', true)
    store.setFlavor('trauma', false)
    for (const key of keys) {
      expect(sharedStuFindings(store.doku)[key]).toEqual(AssessedValue.assessed(value))
      expect(store.doku.stu.automaticSharedAssessments[key]).toBe(false)
    }
  })

  test('preserves positive values even when changed outside the UI', () => {
    const store = setup()
    store.setFlavor('trauma', true)
    for (const finding of Object.values(sharedStuFindings(store.doku))) finding.value = true
    store.setFlavor('trauma', false)
    for (const key of keys) {
      expect(sharedStuFindings(store.doku)[key]).toEqual(AssessedValue.assessed(true))
      expect(store.doku.stu.automaticSharedAssessments[key]).toBe(false)
    }
  })

  test('does not reapply initialization when the flavor has not changed', () => {
    const store = setup()
    store.setFlavor('trauma', true)
    store.doku.xAbcde.trachealDeviation.assessed = false
    const active = JSON.stringify(store.doku)
    store.setFlavor('trauma', true)
    expect(JSON.stringify(store.doku)).toBe(active)
    store.setFlavor('trauma', false)
    const inactive = JSON.stringify(store.doku)
    store.setFlavor('trauma', false)
    expect(JSON.stringify(store.doku)).toBe(inactive)
  })

  test.each([true, false])('persists automatic ownership with trauma=%s and clears it on reset', async enabled => {
    const store = setup()
    store.setFlavor('trauma', true)
    store.setFlavor('trauma', enabled)
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    expectAssessments(restored, enabled)
    for (const key of keys) expect(restored.doku.stu.automaticSharedAssessments[key]).toBe(true)
    restored.setFlavor('trauma', true)
    expectAssessments(restored, true)
    restored.setFlavor('trauma', false)
    expectAssessments(restored, false)
    await restored.newProtocol()
    for (const key of keys) expect(restored.doku.stu.automaticSharedAssessments[key]).toBe(false)
    restored.setFlavor('trauma', true)
    expectAssessments(restored, true)
  })

  test.each([true, false])('does not infer ownership for legacy findings with assessed=%s', async assessed => {
    vi.mocked(loadDokuState).mockResolvedValue({ schemaVersion: 1, doku: {
      flavors: { trauma: true }, stu: { initialized: true },
      xAbcde: { trachealDeviation: { assessed, value: false } },
      xaBcde: { jugularVenousDistension: { assessed, value: false }, emphysema: { assessed, value: false } },
    } })
    const store = setup()
    await store.hydrateFromStorage()
    store.setFlavor('trauma', false)
    expectAssessments(store, assessed)
    store.setFlavor('trauma', true)
    expectAssessments(store, assessed)
    for (const key of keys) expect(store.doku.stu.automaticSharedAssessments[key]).toBe(false)
  })

  test('clears automatic ownership when no-emergency-call resets the examinations', () => {
    const store = setup()
    store.setFlavor('trauma', true)
    store.setFlavor('no_emergency_call', true)
    expectAssessments(store, false)
    for (const key of keys) expect(store.doku.stu.automaticSharedAssessments[key]).toBe(false)
  })
})

describe('Manual edits override Trauma ownership', () => {
  test.each(keys)('keeps explicit negative %s from the STU UI after reload and flavor changes', async key => {
    const store = setup()
    store.setFlavor('trauma', true)
    const wrapper = shallowMount(StuNeck, { global })
    if (key === 'emphysema') {
      const select = wrapper.getComponent(DodoInputSelectChips)
      select.vm.$emit('update:modelValue', ['neck'])
      select.vm.$emit('update:modelValue', [])
    } else {
      const id = key === 'trachealDeviation' ? 'stu-trachea' : 'stu-jugular'
      const toggle = wrapper.findAllComponents(DodoInputToggle).find(input => input.vm.$attrs.id === id)!
      toggle.vm.$emit('update:modelValue', true)
      toggle.vm.$emit('update:modelValue', false)
    }
    expect(store.doku.stu.automaticSharedAssessments[key]).toBe(false)
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    for (let cycle = 0; cycle < 2; cycle++) {
      restored.setFlavor('trauma', false)
      for (const other of keys) {
        expect(sharedStuFindings(restored.doku)[other]).toEqual(new AssessedValue(other === key, false))
      }
      restored.setFlavor('trauma', true)
    }
  })

  test.each(keys)('keeps explicit negative %s from the ABCDE UI', key => {
    const store = setup()
    store.setFlavor('trauma', true)
    // Verlegung exposes the ABCDE controls while the Trauma flavor is still selected.
    store.setFlavor('verlegung', true)
    const wrapper = shallowMount(key === 'trachealDeviation' ? AbcdeAirwayCard : AbcdeBreathingCard, { global })
    const item = wrapper.findAllComponents(DodoExaminationItem).find(input => input.props('id') === key)!
    expect(item.exists()).toBe(true)
    item.getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    expect(store.doku.stu.automaticSharedAssessments[key]).toBe(false)
    store.setFlavor('trauma', false)
    expect(sharedStuFindings(store.doku)[key]).toEqual(AssessedValue.assessed(false))
  })

  test.each(keys.flatMap(key => [true, false].map(assessed => ({ key, assessed }))))(
    'preserves manual assessment=$assessed for $key across flavor changes', ({ key, assessed }) => {
      const store = setup()
      store.setFlavor('trauma', true)
      store.setFlavor('verlegung', true)
      const wrapper = shallowMount(key === 'trachealDeviation' ? AbcdeAirwayCard : AbcdeBreathingCard, { global })
      const item = wrapper.findAllComponents(DodoExaminationItem).find(input => input.props('id') === key)!
      item.vm.$emit('update:assessed', assessed)
      if (!assessed) item.vm.$emit('remove')
      expect(store.doku.stu.automaticSharedAssessments[key]).toBe(false)
      for (let cycle = 0; cycle < 2; cycle++) {
        store.setFlavor('trauma', false)
        expect(sharedStuFindings(store.doku)[key]).toEqual(new AssessedValue(assessed, false))
        store.setFlavor('trauma', true)
        expect(sharedStuFindings(store.doku)[key]).toEqual(new AssessedValue(assessed, false))
      }
    },
  )
})
