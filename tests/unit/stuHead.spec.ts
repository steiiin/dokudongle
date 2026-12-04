import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import { loadDokuState, saveDokuState } from '@/store/persistence'
import { AssessedValue } from '@/types/protocol/input'
import { hasImplicitHeadInjury, type Discharge } from '@/types/protocol/stu'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1, appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(),
  loadProtocolAuditEntries: vi.fn().mockResolvedValue([]), loadTemporaryProtocolState: vi.fn(),
  removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))

beforeEach(() => {
  setActivePinia(createPinia())
  vi.clearAllMocks()
  vi.mocked(loadDokuState).mockResolvedValue(null)
})

function setup() {
  const store = useDokuStore()
  store.doku.ident.age.timespan = 35
  store.setFlavor('trauma', true)
  return store
}

describe('STU head findings', () => {
  test('untouched yes/no controls omit negative text without making the head examination incomplete', () => {
    const store = setup()
    const result = store.stuResult.regions.head
    expect(store.doku.stu.head.skullDeformity.assessed).toBe(false)
    expect(result.summary).toBe('Unauffällig')
    expect(result.positive).toBe(false)
    expect(result.text).toContain('Ohren frei; Nase frei')
    expect(result.text).not.toContain('Schädeldeformität')
    expect(result.text).not.toContain('Kopfverletzung')
    expect(result.text).not.toContain('bewusstlos')
    expect(result.text).not.toContain('Kopfschmerzen')
  })

  test('an explicitly documented skull negative appears, and a positive replaces it', () => {
    const store = setup()
    const finding = store.doku.stu.head.skullDeformity
    finding.assessed = true
    expect(store.stuResult.regions.head.text).toContain('keine Schädeldeformität/Stufenbildung')
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    finding.value = true
    expect(store.stuResult.regions.head.text).toContain('Schädeldeformität/Stufenbildung')
    expect(store.stuResult.regions.head.text).not.toContain('keine Schädeldeformität')
    expect(store.stuResult.hasPositiveFindings).toBe(true)
  })

  test.each<[Discharge, string]>([
    ['none', 'Nase frei'], ['bloody', 'blutiger Ausfluss Nase'], ['clear', 'Liquoraustritt Nase'],
  ])('renders the single nasal selection %s without inventing a side', (value, text) => {
    const store = setup()
    store.doku.stu.head.nose.value = { left: value, right: value }
    expect(store.stuResult.regions.head.text).toContain(text)
    expect(store.stuResult.regions.head.text).not.toMatch(/Nase (li\.|re\.)/)
    expect(store.stuResult.hasPositiveFindings).toBe(value !== 'none')
  })

  test('reports ear findings by side using the selected clinical description', () => {
    const store = setup()
    store.doku.stu.head.ear.value = { left: 'clear', right: 'bloody' }
    expect(store.stuResult.regions.head.text).toContain('Ohr li.: Liquoraustritt; Ohr re.: blutiger Ausfluss')
    expect(store.stuResult.regions.head.text).not.toContain('Ohren frei')
  })

  test('history negatives require explicit selection and never contradict canonical positive values', () => {
    const store = setup()
    const head = store.doku.sampler.symptoms.trauma.head
    const negatives = store.doku.stu.head.documentNegatives
    negatives.injuryPlausible = true
    negatives.initiallyUnconscious = true
    negatives.headache = true
    expect(store.stuResult.regions.head.text).toContain('keine plausible Kopfverletzung')
    expect(store.stuResult.regions.head.text).toContain('keine Kopfschmerzen')
    expect(store.stuResult.regions.head.text).not.toContain('initial nicht bewusstlos')

    head.isInjured = true
    expect(store.stuResult.regions.head.text).toContain('initial nicht bewusstlos')
    expect(store.stuResult.regions.head.text).not.toContain('keine plausible Kopfverletzung')
    head.wasInitiallyUnconscious = true
    store.setHeadache(true)
    expect(store.stuResult.regions.head.text).not.toContain('initial nicht bewusstlos')
    expect(store.stuResult.regions.head.text).not.toContain('keine Kopfschmerzen')
    // History and headache still use their shared D/SAMPLE output paths.
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.generatedProtocol).toContain('Kopfschmerzen')
    expect(store.generatedProtocol).toContain('bewusstlos')
  })

  test.each(['orbital', 'skull', 'ear', 'nose', 'injury'])('does not deny a plausible injury alongside a positive %s finding', finding => {
    const store = setup()
    const head = store.doku.stu.head
    head.documentNegatives.injuryPlausible = true
    if (finding === 'orbital') head.periorbital.value.left = true
    if (finding === 'skull') head.skullDeformity = AssessedValue.assessed(true)
    if (finding === 'ear') head.ear.value.left = 'bloody'
    if (finding === 'nose') head.nose.value = { left: 'clear', right: 'clear' }
    if (finding === 'injury') store.doku.stu.injuries.push({ region: 'head', kinds: ['Wunde'], description: 'Stirn' })
    expect(store.stuResult.hasPositiveFindings).toBe(true)
    expect(store.stuResult.regions.head.text).not.toContain('keine plausible Kopfverletzung')
  })

  test('every assessed structural head sign makes saved SHT history effective without changing the manual decision', () => {
    const checks: ((store: ReturnType<typeof setup>) => void)[] = []
    for (const field of ['ear', 'nose'] as const) {
      for (const side of ['left', 'right'] as const) {
        for (const discharge of ['bloody', 'clear'] as const) {
          checks.push(store => { store.doku.stu.head[field].value[side] = discharge })
        }
      }
    }
    for (const side of ['left', 'right'] as const) checks.push(store => { store.doku.stu.head.periorbital.value[side] = true })
    checks.push(store => { store.doku.stu.head.skullDeformity = AssessedValue.assessed(true) })
    for (const makePositive of checks) {
      setActivePinia(createPinia())
      const store = setup()
      const history = store.doku.sampler.symptoms.trauma.head
      history.Amnesia = 'retrograd'
      store.doku.stu.head.documentNegatives.initiallyUnconscious = true
      expect(hasImplicitHeadInjury(store.doku)).toBe(false)
      makePositive(store)
      expect(hasImplicitHeadInjury(store.doku)).toBe(true)
      expect(history.isInjuryPlausible).toBe(true)
      expect(history.isInjured).toBe(false)
      expect(history.hasSHTIndicators).toBe(true)
      expect(store.generatedProtocol).toContain('retrograde Amnesie')
      expect(store.generatedProtocol).toContain('mgl. SHT')
      expect(store.stuResult.regions.head.text).toContain('initial nicht bewusstlos')
      history.wasInitiallyUnconscious = true
      expect(store.generatedProtocol).toContain('bewusstlos')
      expect(store.stuResult.regions.head.text).not.toContain('initial nicht bewusstlos')
    }
  })

  test('only assessed signs in an examined region imply injury; headache and injury descriptions retain manual plausibility', () => {
    const store = setup()
    const head = store.doku.stu.head
    head.skullDeformity = AssessedValue.assessed(false)
    store.setHeadache(true)
    store.doku.stu.injuries.push({ region: 'head', kinds: ['Wunde'], description: 'Stirn' })
    expect(hasImplicitHeadInjury(store.doku)).toBe(false)
    expect(store.doku.sampler.symptoms.trauma.head.isInjuryPlausible).toBe(false)
    for (const finding of [head.ear, head.nose, head.periorbital, head.skullDeformity]) finding.assessed = false
    head.ear.value = { left: 'clear', right: 'bloody' }
    head.nose.value = { left: 'bloody', right: 'clear' }
    head.periorbital.value = { left: true, right: true }
    head.skullDeformity.value = true
    expect(hasImplicitHeadInjury(store.doku)).toBe(false)
    head.ear.assessed = true
    for (const status of ['unexamined', 'unassessable'] as const) {
      store.doku.stu.regions.head = status
      expect(hasImplicitHeadInjury(store.doku)).toBe(false)
    }
    store.doku.stu.regions.head = 'examined'
    expect(hasImplicitHeadInjury(store.doku)).toBe(true)
  })

  test('flavor changes suspend implicit plausibility without mutating signs or the manual decision', () => {
    const store = setup()
    store.doku.stu.head.periorbital.value.right = true
    const history = store.doku.sampler.symptoms.trauma.head
    history.Amnesia = 'anterograd'
    const savedHead = JSON.stringify(store.doku.stu.head)
    expect(history.isInjuryPlausible).toBe(true)
    store.setFlavor('trauma', false)
    expect(hasImplicitHeadInjury(store.doku)).toBe(false)
    expect(history.isInjuryPlausible).toBe(false)
    expect(history.isInjured).toBe(false)
    expect(history.Amnesia).toBe('anterograd')
    expect(JSON.stringify(store.doku.stu.head)).toBe(savedHead)
    store.setFlavor('trauma', true)
    expect(history.isInjuryPlausible).toBe(true)
    expect(history.isInjured).toBe(false)
    expect(store.generatedProtocol).toContain('anterograde Amnesie')
    for (const flavor of ['no_emergency_call', 'verlegung'] as const) {
      // Check the pure context guard without triggering these flows' intentional reset actions.
      store.doku.flavors[flavor] = true
      expect(hasImplicitHeadInjury(store.doku)).toBe(false)
      store.doku.flavors[flavor] = false
    }
    expect(JSON.stringify(store.doku.stu.head)).toBe(savedHead)
  })
})

describe('STU head compatibility', () => {
  test('preserves different historical nasal sides through hydration and another save', async () => {
    const nose = { assessed: true, value: { left: 'bloody', right: 'clear' } }
    vi.mocked(loadDokuState).mockResolvedValue({ schemaVersion: 1, doku: {
      flavors: { trauma: true }, stu: { initialized: true, head: { nose } },
    } })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    expect(store.doku.stu.head.nose.value).toEqual(nose.value)
    expect(store.doku.stu.head.documentNegatives).toEqual({ injuryPlausible: false, initiallyUnconscious: false, headache: false })
    const text = store.stuResult.regions.head.text
    expect(text).toContain('Nase li.: blutiger Ausfluss; Nase re.: Liquoraustritt')
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    expect(restored.doku.stu.head.nose.value).toEqual(nose.value)
    expect(restored.stuResult.regions.head.text).toBe(text)
  })

  test('retains explicit negatives in saved history and clears their intent for a new protocol', async () => {
    const store = setup()
    store.doku.stu.head.documentNegatives.injuryPlausible = true
    store.doku.stu.head.documentNegatives.headache = true
    store.doku.stu.head.skullDeformity.assessed = true
    const expected = store.stuResult.regions.head.text
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    expect(restored.stuResult.regions.head.text).toBe(expected)
    await restored.newProtocol()
    expect(restored.doku.stu.head.documentNegatives).toEqual({ injuryPlausible: false, initiallyUnconscious: false, headache: false })
    expect(restored.doku.stu.head.skullDeformity.assessed).toBe(false)
    expect(await restored.restoreProtocolFromHistory(restored.protocolHistory[0].id)).toBe(true)
    expect(restored.stuResult.regions.head.text).toBe(expected)
  })
})
