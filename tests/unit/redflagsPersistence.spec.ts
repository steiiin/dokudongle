import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import { loadDokuState, loadTemporaryProtocolState, saveDokuState } from '@/store/persistence'
import { resetProtocol } from '@/types/protocol'
import { TreatmentRedflags } from '@/types/protocol/treatment/treatmentRedflags'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1,
  appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(), loadProtocolAuditEntries: vi.fn(),
  loadTemporaryProtocolState: vi.fn(), removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))

const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value))
beforeEach(() => {
  setActivePinia(createPinia())
  vi.resetAllMocks()
  vi.mocked(loadDokuState).mockResolvedValue(null)
  vi.mocked(loadTemporaryProtocolState).mockResolvedValue(null)
})

describe('RedFlags persistence compatibility', () => {
  test.each([
    'legacy', 'new', 'mixed', 'all', 'subset', 'parent-only', 'legacy-all',
    'bvo-parent-only', 'bvo-all', 'bvo-subset', 'brechdurchfall', 'edited-signal', 'broader-signal',
  ] as const)('round-trips %s selections through active, history and temporary protocols', async mode => {
    const protocol = resetProtocol()
    const flags = protocol.redflags
    flags.noTransportType = 'BvO'
    if (mode === 'legacy' || mode === 'mixed') {
      flags.choosenScenarios = [{ id: 'old-id', name: 'Old name', application: 'BvO', category: 'neuro',
        majorSignals: ['Old major', 'Removed'], minorSignals: ['Old minor'], diagnoses: ['Old diagnosis'], consequences: 'Old risk' }]
      flags.choosenSignals = [{ id: 'removed-from-catalog', text: 'Old custom' }]
      flags.removedMajorSignals = ['Removed']
      flags.removedMinorSignals = ['Old minor']
    }
    if (mode !== 'legacy') {
      flags.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioIds: ['synkope-bvo-orthostatisch'] }]
      flags.removedMajorSignalIds = ['atmung-luftnot']
      flags.removedMinorSignalIds = ['neuro-fallneigung-anhaltend']
    }
    if (mode === 'all' || mode === 'subset' || mode === 'parent-only') {
      flags.scenarioSelections = [{
        scenarioId: 'synkope-bvo',
        subscenarioMode: mode === 'all' ? 'all' : 'selected',
        subscenarioIds: mode === 'subset' ? ['synkope-bvo-orthostatisch'] : [],
      }]
    } else if (mode === 'legacy-all') {
      flags.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioIds: [] }]
    } else if (mode === 'bvo-parent-only' || mode === 'bvo-all') {
      flags.scenarioSelections = [{
        scenarioId: 'schwindel-bvo', subscenarioMode: mode === 'bvo-all' ? 'all' : 'selected', subscenarioIds: [],
      }]
      flags.removedMajorSignalIds = ['hno__ploetzlich_nachlassendes_hoervermoegen']
    } else if (mode === 'bvo-subset') {
      flags.scenarioSelections = [
        { scenarioId: 'blutdruckentgleisung-bvo', subscenarioMode: 'selected', subscenarioIds: ['blutdruckentgleisung-bvo-hyperton'] },
        { scenarioId: 'gastrobeschwerden-bvo', subscenarioMode: 'selected', subscenarioIds: ['gastrobeschwerden-bvo-durchfall'] },
        { scenarioId: 'verkehrsunfall-ohne-beschwerden-bvo', subscenarioMode: 'selected', subscenarioIds: [] },
      ]
    } else if (mode === 'brechdurchfall') {
      flags.scenarioSelections = [{ scenarioId: 'gastroenteritis-bvo', subscenarioIds: [] }]
    } else if (mode === 'edited-signal') {
      flags.scenarioSelections = [{ scenarioId: 'schleudertrauma-bvo', subscenarioMode: 'selected', subscenarioIds: [] }]
      flags.removedMajorSignalIds = ['neuro__neue_stand_gangunsicherheit']
      expect(flags.getResolvedContent().majorSignals.map(signal => signal.id)).not.toContain('neuro__neue_stand_gangunsicherheit')
    } else if (mode === 'broader-signal') {
      flags.noTransportType = 'Verweigerung'
      flags.scenarioSelections = [{ scenarioId: 'akute-verwirrtheit-delir-verweigerung', subscenarioMode: 'selected', subscenarioIds: ['gedaechtnisstoerung-amnesie-verweigerung'] }]
      // A previously hidden, narrower symptom must not hide a new general vision warning.
      flags.removedMajorSignalIds = ['sehstoerung__ploetzlicher_sehverlust', 'sehstoerung__rasche_sehverschlechterung']
      expect(flags.getResolvedContent().majorSignals.map(signal => signal.id)).toContain('sehstoerungen')
    }
    const expected = flags.getRedflagBlock()
    const raw = copy(protocol)
    // Historical snapshots may still contain descriptions outside the current model.
    for (const scenario of raw.redflags.choosenScenarios) {
      Object.assign(scenario, { requirements: 'Old requirement' })
    }
    delete (raw.redflags as Partial<TreatmentRedflags>).lastNoTransportType
    if (mode === 'legacy') {
      for (const key of ['scenarioSelections', 'removedMajorSignalIds', 'removedMinorSignalIds'] as const) {
        delete (raw.redflags as Partial<TreatmentRedflags>)[key]
      }
    }
    vi.mocked(loadDokuState).mockResolvedValueOnce({ schemaVersion: 1, doku: raw,
      protocolHistory: [{ id: 'history', archivedAt: '2026-10-30T10:00:00.000Z', doku: copy(raw) }] })
    vi.mocked(loadTemporaryProtocolState).mockResolvedValueOnce({ schemaVersion: 1, savedAt: '2026-10-30T11:00:00.000Z', doku: copy(raw) })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    expect(store.doku.redflags).toBeInstanceOf(TreatmentRedflags)
    expect(store.doku.redflags.lastNoTransportType).toBe(flags.noTransportType)
    expect(store.doku.redflags.getRedflagBlock()).toBe(expected)
    expect(store.doku.redflags.choosenScenarios).toEqual(raw.redflags.choosenScenarios)
    expect(store.protocolHistory).toHaveLength(2)
    for (const entry of store.protocolHistory) {
      expect(entry.doku.redflags.lastNoTransportType).toBe(flags.noTransportType)
      expect(entry.doku.redflags.getRedflagBlock()).toBe(expected)
      expect(entry.doku.redflags.scenarioSelections).toEqual(flags.scenarioSelections)
    }
    expect(store.doku.redflags.scenarioSelections).toEqual(flags.scenarioSelections)
    await store.persistToStorage()
    const saved = copy(vi.mocked(saveDokuState).mock.lastCall![0])
    expect(saved.doku.redflags.choosenScenarios).toEqual(raw.redflags.choosenScenarios)
    setActivePinia(createPinia())
    vi.mocked(loadDokuState).mockResolvedValueOnce(saved)
    const restarted = useDokuStore()
    await restarted.hydrateFromStorage()
    expect(restarted.doku.redflags.getRedflagBlock()).toBe(expected)
    expect(restarted.doku.redflags.scenarioSelections).toEqual(flags.scenarioSelections)
    expect(await restarted.restoreProtocolFromHistory('history')).toBe(true)
    expect(restarted.doku.redflags.getRedflagBlock()).toBe(expected)
    expect(restarted.doku.redflags.scenarioSelections).toEqual(flags.scenarioSelections)
  })

  test.each([
    ['BvO', true], ['BvO', false], ['Verweigerung', true], ['Verweigerung', false],
  ] as const)('round-trips mode memory and details for %s (active: %s) through restart and history', async (mode, active) => {
    const store = useDokuStore()
    store.setNoTransportType(mode)
    store.doku.redflags.consent = 'Fähig'
    store.doku.redflags.choosenSignals = [{ id: 'custom', text: 'Persisted warning' }]
    store.doku.redflags.disableMinorBlock = true
    if (!active) store.setNoTransportType('')
    const expectedFlags = copy(store.doku.redflags)
    const expectedText = store.generatedProtocol
    await store.persistToStorage()
    const saved = copy(vi.mocked(saveDokuState).mock.lastCall![0])
    saved.protocolHistory = [{ id: 'saved-mode', archivedAt: '2026-11-30T10:00:00.000Z', doku: copy(saved.doku) }]
    setActivePinia(createPinia())
    vi.mocked(loadDokuState).mockResolvedValueOnce(saved)
    vi.mocked(loadTemporaryProtocolState).mockResolvedValueOnce({
      schemaVersion: 1, savedAt: '2026-11-30T11:00:00.000Z', doku: copy(saved.doku),
    })
    const restarted = useDokuStore()
    await restarted.hydrateFromStorage()
    expect(copy(restarted.doku.redflags)).toEqual(expectedFlags)
    expect(restarted.generatedProtocol).toBe(expectedText)
    expect(restarted.protocolHistory).toHaveLength(2)
    for (const entry of restarted.protocolHistory) {
      expect(copy(entry.doku.redflags)).toEqual(expectedFlags)
    }
    expect(await restarted.restoreProtocolFromHistory('saved-mode')).toBe(true)
    expect(copy(restarted.doku.redflags)).toEqual(expectedFlags)
    restarted.setNoTransportType(mode)
    expect(copy(restarted.doku.redflags)).toEqual({ ...expectedFlags, noTransportType: mode })
    expect(restarted.generatedProtocol).toContain('Persisted warning')
    restarted.setNoTransportType('')
    await restarted.persistToStorage()
    const inactive = copy(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    vi.mocked(loadDokuState).mockResolvedValueOnce(inactive)
    const secondRestart = useDokuStore()
    await secondRestart.hydrateFromStorage()
    const other = mode === 'BvO' ? 'Verweigerung' : 'BvO'
    secondRestart.setNoTransportType(other)
    expect(secondRestart.doku.redflags).toEqual(Object.assign(new TreatmentRedflags(), {
      noTransportType: other, lastNoTransportType: other, consent: 'Fähig',
    }))
    expect(secondRestart.generatedProtocol).not.toContain('Persisted warning')
  })

  test.each(['BvO', 'Verweigerung'] as const)('does not infer a mode or discard inactive legacy contents before selecting %s', async mode => {
    const raw = copy(resetProtocol())
    raw.redflags.choosenSignals = [{ id: 'custom', text: 'Legacy warning' }]
    raw.redflags.disableMinorBlock = true
    delete (raw.redflags as Partial<TreatmentRedflags>).lastNoTransportType
    vi.mocked(loadDokuState).mockResolvedValueOnce({ schemaVersion: 1, doku: raw })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    expect(store.doku.redflags.lastNoTransportType).toBe('')
    expect(store.doku.redflags.noTransportType).toBe('')
    expect(store.generatedProtocol).not.toContain('Legacy warning')
    store.setNoTransportType(mode)
    expect(store.doku.redflags.lastNoTransportType).toBe(mode)
    expect(store.doku.redflags.choosenSignals).toEqual(raw.redflags.choosenSignals)
    expect(store.doku.redflags.disableMinorBlock).toBe(true)
    expect(store.generatedProtocol).toContain('Legacy warning')
  })

  test('preserves unknown and wrongly assigned IDs without dropping the rest of a saved protocol', async () => {
    const raw = copy(resetProtocol())
    raw.situation._text = 'Keep this protocol'
    raw.redflags.noTransportType = 'BvO'
    raw.redflags.scenarioSelections = [
      { scenarioId: 'missing-parent', subscenarioIds: [] },
      { scenarioId: 'synkope-bvo', subscenarioIds: ['missing-child'] },
      { scenarioId: 'synkope-verweigerung', subscenarioIds: ['synkope-bvo-orthostatisch'] },
    ]
    vi.mocked(loadDokuState).mockResolvedValueOnce({ schemaVersion: 1, doku: raw })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    expect(store.doku.situation.value).toBe('Keep this protocol')
    expect(store.doku.redflags.scenarioSelections).toEqual(raw.redflags.scenarioSelections)
    expect(store.doku.redflags.getResolvedContent().resolutions.every(entry => entry.error)).toBe(true)
    expect(store.generatedProtocol).toContain('RedFlags-Auswahl prüfen')
    expect(vi.mocked(saveDokuState).mock.lastCall![0].doku.redflags.scenarioSelections).toEqual(raw.redflags.scenarioSelections)
  })
})
