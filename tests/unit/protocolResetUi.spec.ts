import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import { loadDokuState, loadTemporaryProtocolState, saveDokuState } from '@/store/persistence'
import { resetProtocol } from '@/types/protocol'
import { SampleMedicationItem, type SampleMedication } from '@/types/protocol/sample'
import { protocolValues } from '@/utils/protocol-values'
import AbcdeBleedingCard from '@/views/doku/abcde/AbcdeBleedingCard.vue'
import AbcdeAirwayCard from '@/views/doku/abcde/AbcdeAirwayCard.vue'
import AbcdeBreathingCard from '@/views/doku/abcde/AbcdeBreathingCard.vue'
import AbcdeCirculationCard from '@/views/doku/abcde/AbcdeCirculationCard.vue'
import AbcdeDisabilityCard from '@/views/doku/abcde/AbcdeDisabilityCard.vue'
import AbcdeExposureCard from '@/views/doku/abcde/AbcdeExposureCard.vue'
import SampleMedicationsCard from '@/views/doku/sample/SampleMedicationsCard.vue'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1,
  appendProtocolAuditEntry: vi.fn(),
  loadDokuState: vi.fn(),
  loadProtocolAuditEntries: vi.fn().mockResolvedValue([]),
  loadTemporaryProtocolState: vi.fn(),
  removeTemporaryProtocolState: vi.fn(),
  saveDokuState: vi.fn(),
}))

enableAutoUnmount(afterEach)
beforeEach(() => {
  setActivePinia(createPinia())
  vi.resetAllMocks()
  vi.mocked(loadDokuState).mockResolvedValue(null)
  vi.mocked(loadTemporaryProtocolState).mockResolvedValue(null)
})

function mountCards() {
  for (const component of [AbcdeBleedingCard, AbcdeAirwayCard, AbcdeBreathingCard,
    AbcdeCirculationCard, AbcdeDisabilityCard, AbcdeExposureCard, SampleMedicationsCard]) {
    shallowMount(component)
  }
}

function seedProtocol(level: SampleMedication['level']) {
  const store = useDokuStore()
  const p = store.doku
  p.flavors.trauma = true
  p.ident.age.timespan = 72
  p.situation.setText('Vorheriger Einsatz')
  p.xAbcde.isBreathing = false
  p.xaBcde.mechanics.pattern = 'Kußmaul-Atmung'
  p.xabCde.pulse.centralStrength = 'nicht'
  p.xabCde.pulse.peripheralStrength = 'nicht'
  p.xabCde.chest.pain = 'starke'
  p.xabCde.edema.assessed = true
  p.xabCde.edema.value = { grade: 'Unterschenkelödeme', variation: 'zunehmend' }
  p.xabcDe.baseline = true
  Object.assign(p.sampler.medication, {
    level,
    Flags: { oak: 'Apixaban', tah: 'ASS', insulin: true },
    isPlanAvailable: true,
    PlanMedication: [new SampleMedicationItem({ Name: 'ASS', Times: ['morgens'] })],
    MinormedDescription: 'Pille',
    TetanusStatus: 'ja',
  })
  return store
}

describe('protocol reset with mounted clinical cards', () => {
  describe.each(['newProtocol', 'autoResetProtocol'] as const)('%s', action => {
    test.each(['n/a', '', 'unknown', 'minor', 'major'] as const)(
      'preserves all defaults after resetting medication level %j', async level => {
        const store = seedProtocol(level)
        mountCards()
        const expected = protocolValues(resetProtocol())
        const previousMedication = protocolValues(store.doku.sampler.medication)

        await store[action]()
        await nextTick()
        expect(protocolValues(store.doku)).toEqual(expected)
        expect(store.hasProtocolData).toBe(false)
        expect(protocolValues(store.protocolHistory[0].doku.sampler.medication)).toEqual(previousMedication)

        await store.persistToStorage()
        const saved = vi.mocked(saveDokuState).mock.lastCall![0]
        vi.mocked(loadDokuState).mockResolvedValueOnce(saved)
        await store.hydrateFromStorage()
        await nextTick()
        expect(protocolValues(store.doku)).toEqual(expected)
        expect(store.hasProtocolData).toBe(false)

        await store[action]()
        await nextTick()
        expect(protocolValues(store.doku)).toEqual(expected)
        expect(store.hasProtocolData).toBe(false)
        expect(store.protocolHistory).toHaveLength(1)
      },
    )
  })

  test.each(['history', 'storage'] as const)('preserves medication including tetanus when loading from %s', async source => {
    const store = seedProtocol('major')
    mountCards()
    const expected = protocolValues(store.doku.sampler.medication)
    await store.persistToStorage()
    const saved = vi.mocked(saveDokuState).mock.lastCall![0]
    await store.newProtocol()
    await nextTick()

    if (source === 'history') {
      await expect(store.restoreProtocolFromHistory(store.protocolHistory[0].id)).resolves.toBe(true)
    } else {
      vi.mocked(loadDokuState).mockResolvedValueOnce(saved)
      await store.hydrateFromStorage()
    }
    await nextTick()
    expect(protocolValues(store.doku.sampler.medication)).toEqual(expected)
  })
})

describe('dependent fields within the same protocol', () => {
  test('still clears medication details and tetanus on selection changes', async () => {
    const store = seedProtocol('major')
    shallowMount(SampleMedicationsCard)
    const medication = store.doku.sampler.medication
    medication.isPlanAvailable = false
    medication.level = 'minor'
    await nextTick()
    expect(medication.PlanMedication).toEqual([])
    expect(medication.isPlanAvailable).toBe(true)
    expect(medication.MinormedDescription).toBe('')
    expect(medication.TetanusStatus).toBe('ja')

    medication.MinormedDescription = 'Pille'
    medication.level = 'n/a'
    await nextTick()
    expect(medication.MinormedDescription).toBe('')
    expect(medication.TetanusStatus).toBe('')
  })

  test('still clears tetanus when trauma changes within the protocol', async () => {
    const store = seedProtocol('major')
    shallowMount(SampleMedicationsCard)
    store.setFlavor('trauma', false)
    await nextTick()
    expect(store.doku.sampler.medication.TetanusStatus).toBe('')
  })

  test('clears edema variation on selection but preserves replacement defaults', async () => {
    const store = seedProtocol('major')
    shallowMount(AbcdeCirculationCard)
    const edema = store.doku.xabCde.edema
    edema.value.grade = 'keine Ödeme'
    await nextTick()
    expect(edema.value.variation).toBe('')

    edema.value = { grade: 'Unterschenkelödeme', variation: 'zunehmend' }
    await nextTick()
    edema.value = resetProtocol().xabCde.edema.value
    await nextTick()
    expect(edema.value).toEqual({ grade: 'keine Ödeme', variation: 'bekannt' })
  })
})
