import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import { TreatmentRedflags } from '@/types/protocol/treatment/treatmentRedflags'
import { ProtocolCourse } from '@/types/protocol'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1,
  appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(), loadProtocolAuditEntries: vi.fn(),
  loadTemporaryProtocolState: vi.fn(), removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))

const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const fillDetails = (store: ReturnType<typeof useDokuStore>) => {
  const flags = store.doku.redflags
  const application = flags.noTransportType || 'BvO'
  flags.choosenScenarios = [{
    id: 'legacy', name: 'Legacy scenario', requirements: '', application, category: 'neuro',
    majorSignals: ['LEGACY_WARNING'], minorSignals: ['MINOR_WARNING'],
    diagnoses: ['LEGACY_DIAGNOSIS'], consequences: 'LEGACY_CONSEQUENCE',
  }]
  flags.scenarioSelections = [{
    scenarioId: application === 'BvO' ? 'synkope-bvo' : 'synkope-verweigerung', subscenarioIds: [],
  }]
  flags.choosenSignals = [{ id: 'custom', text: 'CUSTOM_WARNING' }]
  flags.removedMajorSignals = ['Removed major']
  flags.removedMinorSignals = ['Removed minor']
  flags.removedMajorSignalIds = ['removed-major']
  flags.removedMinorSignalIds = ['removed-minor']
  flags.disableMinorBlock = true
}

describe('explanation flavor state', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  test.each(['BvO', 'Verweigerung'] as const)('preserves %s details across repeated activation and deselection', mode => {
    const store = useDokuStore()
    store.doku.redflags.consent = 'Fähig'
    store.setNoTransportType(mode)
    fillDetails(store)
    const before = copy(store.doku.redflags)
    const output = store.generatedProtocol
    expect(output).toContain('CUSTOM_WARNING')
    expect(output).toContain('LEGACY_DIAGNOSIS')
    expect(output.includes('Transport nicht gewünscht.')).toBe(mode === 'Verweigerung')

    store.setNoTransportType(mode)
    expect(copy(store.doku.redflags)).toEqual(before)
    store.setNoTransportType('')
    store.setNoTransportType('')
    expect(copy(store.doku.redflags)).toEqual({ ...before, noTransportType: '' })
    expect(store.generatedProtocol).not.toContain('CUSTOM_WARNING')
    expect(store.generatedProtocol).not.toContain('LEGACY_DIAGNOSIS')
    expect(store.generatedProtocol).not.toContain('Transport nicht gewünscht.')
    expect(store.generatedProtocol).toContain('Pat. eingewilligt.')

    store.setNoTransportType(mode)
    expect(copy(store.doku.redflags)).toEqual(before)
    expect(store.generatedProtocol).toBe(output)
  })

  test.each([
    ['BvO', 'Verweigerung', false], ['Verweigerung', 'BvO', false],
    ['BvO', 'Verweigerung', true], ['Verweigerung', 'BvO', true],
  ] as const)('resets all details from %s to %s (via deselection: %s), retaining consent', (from, to, deselect) => {
    const store = useDokuStore()
    store.doku.redflags.consent = 'Zeitkritisch'
    store.setNoTransportType(from)
    fillDetails(store)
    if (deselect) store.setNoTransportType('')
    store.setNoTransportType(to)
    expect(store.doku.redflags).toBeInstanceOf(TreatmentRedflags)
    expect(store.doku.redflags).toEqual(Object.assign(new TreatmentRedflags(), {
      noTransportType: to, lastNoTransportType: to, consent: 'Zeitkritisch',
    }))
    expect(store.generatedProtocol).not.toContain('CUSTOM_WARNING')
    expect(store.generatedProtocol).not.toContain('LEGACY_DIAGNOSIS')
    expect(store.generatedProtocol.includes('Transport nicht gewünscht.')).toBe(to === 'Verweigerung')
    expect(store.generatedProtocol).toContain('Aufgrund zeitkritischer Situation')
  })

  test.each(['BvO', 'Verweigerung'] as const)('keeps unknown legacy details on first activation of %s', mode => {
    const store = useDokuStore()
    fillDetails(store)
    const before = copy(store.doku.redflags)
    store.setNoTransportType(mode)
    expect(copy(store.doku.redflags)).toEqual({ ...before, noTransportType: mode, lastNoTransportType: mode })
  })

  test('an inactive remembered mode alone does not count as data or create a history entry', async () => {
    const store = useDokuStore()
    store.setNoTransportType('BvO')
    expect(store.hasProtocolData).toBe(true)
    store.setNoTransportType('')
    expect(store.doku.redflags.lastNoTransportType).toBe('BvO')
    expect(store.hasProtocolData).toBe(false)
    await store.newProtocol()
    expect(store.protocolHistory).toEqual([])
    expect(store.doku.redflags.lastNoTransportType).toBe('')
  })

  test.each(['no_emergency_call', 'new'] as const)('%s resets the mode, memory, details and consent', async reset => {
    const store = useDokuStore()
    store.doku.redflags.consent = 'Fähig'
    store.setNoTransportType('BvO')
    fillDetails(store)
    store.setNoTransportType('')
    if (reset === 'new') await store.newProtocol()
    else store.setFlavor(reset, true)
    expect(store.doku.redflags).toEqual(new TreatmentRedflags())
  })

  test.each(['verlegung', 'nef'] as const)('%s suppresses retained explanation output and restores it when deselected', flavor => {
    const store = useDokuStore()
    store.setNoTransportType('BvO')
    fillDetails(store)
    const before = copy(store.doku.redflags)
    if (flavor === 'nef') store.doku.course = ProtocolCourse.NEF_VOR_ORT
    else store.setFlavor(flavor, true)
    expect(store.generatedProtocol).not.toContain('CUSTOM_WARNING')
    expect(copy(store.doku.redflags)).toEqual(before)
    if (flavor === 'nef') store.doku.course = ProtocolCourse.TRANSPORT
    else store.setFlavor(flavor, false)
    expect(store.generatedProtocol).toContain('CUSTOM_WARNING')
  })
})
