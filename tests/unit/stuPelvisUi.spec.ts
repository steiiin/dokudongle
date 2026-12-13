import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import StuCard from '@/views/doku/stu/StuCard.vue'
import StuPelvis from '@/views/doku/stu/StuPelvis.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1, appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(),
  loadProtocolAuditEntries: vi.fn().mockResolvedValue([]), loadTemporaryProtocolState: vi.fn(),
  removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))

enableAutoUnmount(afterEach)
beforeEach(() => {
  setActivePinia(createPinia())
  useDokuStore().setFlavor('trauma', true)
})

test.each(['examined', 'unexamined', 'unassessable'] as const)('preserves saved %s Becken findings on mount and assesses only on input', status => {
  const store = useDokuStore()
  store.doku.stu.regions.pelvis = status
  const pelvis = store.doku.sampler.symptoms.trauma.pelvis
  pelvis.pressurePain = true
  const before = JSON.stringify(store.doku)
  const wrapper = shallowMount(StuCard, { global: {
    renderStubDefaultSlot: true,
    stubs: { StuPelvis: false },
  } })
  const inputs = wrapper.getComponent(StuPelvis).findAllComponents(DodoInputToggle)
  expect(inputs).toHaveLength(5)
  expect(inputs[3].props('modelValue')).toBe(true)
  expect(JSON.stringify(store.doku)).toBe(before)
  const keys = ['hasHemodynamicInstability', 'hasHighEnergyMechanism', 'hasObviousInjuries', 'pressurePain', 'spontaneousPain'] as const
  for (const [index, key] of keys.entries()) {
    for (const value of [true, false]) {
      store.doku.stu.regions.pelvis = status
      inputs[index].vm.$emit('update:modelValue', value)
      expect(pelvis[key]).toBe(value)
      expect(store.doku.stu.regions.pelvis).toBe('examined')
    }
  }
})
