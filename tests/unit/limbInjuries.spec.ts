import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import { loadDokuState, saveDokuState } from '@/store/persistence'
import { createLimbInjury, injurySourceIds, limbKeys, renderLimbInjury, type LimbDmsState } from '@/data/blocks/injuries'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1, appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(),
  loadProtocolAuditEntries: vi.fn().mockResolvedValue([]), loadTemporaryProtocolState: vi.fn(),
  removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))
beforeEach(() => { setActivePinia(createPinia()); vi.clearAllMocks(); vi.mocked(loadDokuState).mockResolvedValue(null) })
function setup() { const store = useDokuStore(); store.setFlavor('trauma', true); return store }
function outputBlock(store: ReturnType<typeof setup>, block: string) {
  return store.generatedOutput.spans.filter(span => span.block === block).map(span => store.generatedProtocol.slice(span.start, span.end)).join('')
}

describe('shared extremity findings', () => {
  test.each(limbKeys)('%s places injuries and both intact and abnormal pDMS only in symptoms', key => {
    const store = setup()
    store.setLimbInjured(key, true)
    const limb = store.doku.sampler.symptoms.trauma.limbs[key]
    const label = `${key.startsWith('arm') ? 'Arm' : 'Bein'} ${key.endsWith('Left') ? 'li.' : 're.'}`
    store.doku.sampler.symptoms.additionalSymptoms.setText('Eigener Text bleibt.')
    expect(outputBlock(store, 'sampler')).toContain(`${label}: pDMS distal intakt`)
    expect(outputBlock(store, 'sampler')).toContain('Eigener Text bleibt.')
    expect(outputBlock(store, 'abcde')).not.toContain('pDMS')
    expect(store.generatedProtocol.match(/pDMS distal intakt/g)).toHaveLength(1)
    expect(store.textAreaBlocks.find(block => block.id === `${injurySourceIds[key]}.findings`))
      .toMatchObject({ target: 'sampler.symptoms.additionalSymptoms', text: `${label}: Verletzung` })
    expect(store.stuResult.regions.limbs.text).toBe('')
    expect(store.stuResult.regions.limbs.summary).toContain(`${label}: Verletzung`)
    expect(store.generatedProtocol).not.toContain('STU:')
    const intactBlock = () => store.textAreaBlocks.find(block => block.id === `${injurySourceIds[key]}.dmsIntact`)
    expect(intactBlock()).toMatchObject({ target: 'sampler.symptoms.additionalSymptoms', text: `${label}: pDMS distal intakt` })

    limb.dms.state = 'gestoert'
    limb.dms.deficit = 'Taubheit'
    expect(outputBlock(store, 'sampler')).toContain(`${label}: Verletzung\n${label}: pDMS gestört (Taubheit)`)
    expect(outputBlock(store, 'abcde')).not.toContain('pDMS')
    expect(store.generatedProtocol.match(/pDMS gestört/g)).toHaveLength(1)
    expect(intactBlock()).toBeUndefined()

    for (const state of ['', 'unassessed', 'unassessable'] satisfies LimbDmsState[]) {
      limb.dms.state = state
      expect(store.generatedProtocol).not.toContain('pDMS')
      expect(store.generatedProtocol).not.toContain('Taubheit')
      expect(intactBlock()).toBeUndefined()
    }
    limb.dms.state = 'iO'
    expect(outputBlock(store, 'sampler')).toContain(`${label}: pDMS distal intakt`)
    expect(store.generatedProtocol).not.toContain('Taubheit')
    // Hidden saved pDMS must not report a finding after the limb is disabled.
    limb.isInjured = false
    expect(store.generatedProtocol).not.toContain('pDMS')
    expect(store.generatedProtocol).not.toContain('STU:')
  })

  test('preserves intact pDMS block activation through storage without duplicating injuries in symptoms', async () => {
    const store = setup()
    store.setLimbInjured('armLeft', true)
    const blockId = `${injurySourceIds.armLeft}.dmsIntact`
    store.setTextAreaBlockActive(blockId, false)
    expect(store.generatedProtocol).not.toContain('pDMS')
    expect(outputBlock(store, 'sampler')).toContain('Arm li.: Verletzung')
    expect(outputBlock(store, 'abcde')).not.toContain('Verletzung')
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    expect(restored.generatedProtocol).not.toContain('pDMS')
    restored.setTextAreaBlockActive(blockId, true)
    expect(outputBlock(restored, 'sampler')).toContain('Arm li.: pDMS distal intakt')
    expect(restored.generatedProtocol.match(/pDMS distal intakt/g)).toHaveLength(1)
  })

  test.each(limbKeys)('%s activates normally, removes immediately and starts clean on reactivation', key => {
    const store = setup()
    expect(store.stuResult.regions.limbs.summary).toBe('Unauffällig')
    expect(store.generatedProtocol).not.toContain('pDMS')
    store.setLimbInjured(key, true)
    const limb = store.doku.sampler.symptoms.trauma.limbs[key]
    expect(limb.dms.state).toBe('iO')
    const injury = createLimbInjury()
    injury.findings = ['Wunde']
    injury.woundNote = 'verschmutzt'
    store.saveLimbInjury(key, injury)
    limb.dms.state = 'gestoert'
    limb.dms.deficit = 'Taubheit'
    store.doku.Xabcde.description.setText('Blutung am Arm versorgt')
    store.setLimbInjured(key, true)
    expect(limb.injuries).toHaveLength(1)
    expect(limb.dms.state).toBe('gestoert')
    expect(store.textAreaBlocks.find(block => block.sourceId === injurySourceIds[key])?.text).toContain('verschmutzt')
    store.setLimbInjured(key, false)
    expect(limb.injuries).toEqual([])
    expect(limb.dms).toMatchObject({ state: '', deficit: '' })
    expect(store.doku.Xabcde.description.value).toBe('Blutung am Arm versorgt')
    expect(store.textAreaBlocks.some(block => block.sourceId === injurySourceIds[key])).toBe(false)
    expect(store.stuResult.regions.limbs.text).not.toContain('Taubheit')
    store.setLimbInjured(key, true)
    expect(limb.dms.state).toBe('iO')
    expect(limb.injuries).toEqual([])
  })

  test('keeps each injury with its location and renders each entry and pDMS only once', () => {
    const store = setup()
    store.setLimbInjured('armLeft', true)
    const fracture = { ...createLimbInjury(), location: 'Unterarm' as const, segment: 'distal' as const,
      findings: ['Fehlstellung', 'Druckschmerz'] as const, suspicions: ['V. a. Fraktur'] }
    store.saveLimbInjury('armLeft', { ...fracture, findings: [...fracture.findings] })
    const wound = createLimbInjury()
    wound.location = 'Ellenbogen'; wound.findings = ['Wunde']; wound.woundTypes = ['Schürfwunde']
    store.saveLimbInjury('armLeft', wound)
    const report = store.generatedProtocol
    expect(report).toContain('Unterarm li. distal: Druckschmerz, Fehlstellung; V. a. Fraktur')
    expect(report).toContain('Ellenbogen li.: Wunde; Schürfwunde')
    expect(report.match(/Unterarm li\./g)).toHaveLength(1)
    expect(report.match(/pDMS distal intakt/g)).toHaveLength(1)
    expect(report).not.toMatch(/offene Fraktur|kein Druckschmerz am|frei beweglich/)
    wound.woundNote = '2 cm'
    store.saveLimbInjury('armLeft', wound)
    expect(store.doku.sampler.symptoms.trauma.limbs.armLeft.injuries).toHaveLength(2)
    expect(store.generatedProtocol).toContain('2 cm')
    store.removeLimbInjury('armLeft', wound.id)
    expect(store.generatedProtocol).not.toContain('Schürfwunde')
    expect(store.generatedProtocol).toContain('Unterarm li.')
  })

  test('allows location-only, unknown location and suspicion-only entries without inventing findings', () => {
    const injury = createLimbInjury()
    injury.location = 'Sprunggelenk'
    expect(renderLimbInjury('legRight', injury)).toBe('Sprunggelenk re.')
    injury.location = ''; injury.suspicions = ['V. a. Distorsion']
    expect(renderLimbInjury('legRight', injury)).toBe('Bein re.; V. a. Distorsion')
    injury.suspicions = []; injury.findings = ['Schmerz', 'Druckschmerz', 'Wunde']
    expect(renderLimbInjury('legRight', injury)).toContain('Schmerz, Druckschmerz, Wunde')
    expect(renderLimbInjury('legRight', injury)).not.toContain('V. a.')
  })

  test('retains dependent details while excluding them until their finding is selected again', () => {
    const injury = createLimbInjury()
    injury.findings = ['Wunde', 'Fehlstellung']
    injury.woundTypes = ['Bisswunde']; injury.woundOther = 'andere Art'; injury.woundNote = 'Fremdkörper'
    injury.deformity = ['Rotation']
    const original = renderLimbInjury('armRight', injury)
    injury.findings = []
    expect(renderLimbInjury('armRight', injury)).not.toMatch(/Bisswunde|andere Art|Fremdkörper|Rotation/)
    injury.findings = ['Wunde', 'Fehlstellung']
    expect(renderLimbInjury('armRight', injury)).toBe(original)
    injury.location = 'Hand'; injury.part = 'Finger'; injury.finger = 'Daumen'; injury.segment = 'distal'
    expect(renderLimbInjury('armRight', injury)).toContain('Hand re. Finger, Daumen')
    expect(renderLimbInjury('armRight', injury)).not.toContain('distal')
    injury.location = 'Schulter'
    expect(renderLimbInjury('armRight', injury)).not.toMatch(/Finger|Daumen|distal/)
  })

  test('roundtrips details, activation and pDMS through storage and protocol history', async () => {
    const store = setup()
    store.setLimbInjured('legRight', true)
    const injury = createLimbInjury()
    injury.location = 'Sprunggelenk'; injury.findings = ['Schwellung', 'Druckschmerz']
    store.saveLimbInjury('legRight', injury)
    store.doku.sampler.symptoms.trauma.limbs.legRight.dms.state = 'gestoert'
    store.doku.sampler.symptoms.trauma.limbs.legRight.dms.deficit = 'Motorik schmerzbedingt eingeschränkt'
    const before = store.generatedProtocol
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    expect(restored.generatedProtocol).toBe(before)
    expect(restored.doku.sampler.symptoms.trauma.limbs.legRight.injuries).toEqual([injury])
    await restored.newProtocol()
    expect(restored.doku.sampler.symptoms.trauma.limbs.legRight.injuries).toEqual([])
    await restored.restoreProtocolFromHistory(restored.protocolHistory[0].id)
    expect(restored.generatedProtocol).toBe(before)
    restored.setFlavor('trauma', false); restored.setFlavor('trauma', true)
    expect(restored.generatedProtocol).toBe(before)
  })
})

describe('historical extremity migration', () => {
  test('imports positive thigh findings once, preserves ambiguous injuries and does not infer a normal pDMS', async () => {
    vi.mocked(loadDokuState).mockResolvedValue({ schemaVersion: 1, doku: {
      flavors: { trauma: true },
      stu: { regions: { limbs: 'unexamined' }, injuries: [{ region: 'limbs', kinds: ['Wunde'], description: 'Seite unklar' }],
        thighs: { left: { swelling: { assessed: true, value: true }, deformity: { assessed: false, value: true },
          tenderness: { assessed: true, value: false } } } },
      sampler: { symptoms: { trauma: { limbs: {
        armRight: { isInjured: true, dms: { state: '', deficit: '' } },
        armLeft: { isInjured: false, dms: { state: 'gestoert', deficit: 'Taubheit' } },
      } } } },
    } })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    const limb = store.doku.sampler.symptoms.trauma.limbs.legLeft
    expect(limb.isInjured).toBe(true)
    expect(limb.injuries).toHaveLength(1)
    expect(limb.injuries[0]).toMatchObject({ location: 'Oberschenkel', findings: ['Schwellung'] })
    expect(limb.dms.state).toBe('unassessed')
    expect(store.generatedProtocol).toContain('Seite unklar')
    expect(store.generatedProtocol).not.toContain('pDMS nicht beurteilbar (Altangabe)')
    expect(store.generatedProtocol).toContain('Taubheit')
    expect(store.generatedProtocol).not.toContain('pDMS distal intakt')
    const before = store.generatedProtocol
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    expect(restored.generatedProtocol).toBe(before)
    expect(restored.doku.sampler.symptoms.trauma.limbs.legLeft.injuries).toHaveLength(1)
    restored.setLimbInjured('legLeft', false)
    await restored.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    await restored.hydrateFromStorage()
    expect(restored.doku.sampler.symptoms.trauma.limbs.legLeft.injuries).toEqual([])
  })
})
