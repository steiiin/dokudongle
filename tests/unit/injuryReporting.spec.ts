import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import { loadDokuState, saveDokuState } from '@/store/persistence'
import { ProtocolVerbosity } from '@/types/protocol'
import { stuRegions, type StuRegion } from '@/types/protocol/stu'
import { createLimbInjury, injurySourceIds } from '@/data/blocks/injuries'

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

function outputBlock(store: ReturnType<typeof setup>, block: string) {
  return store.generatedOutput.spans.filter(span => span.block === block)
    .map(span => store.generatedProtocol.slice(span.start, span.end)).join('')
}

describe('injury reporting in Symptoms', () => {
  test('prints the head laceration directly before WS without reducing D/E detail', () => {
    const store = setup()
    store.doku.stu.injuries.push({ region: 'head', kinds: ['Verletzung', 'Blutung'], description: 'Platzwunde' })
    expect(store.stuResult.text).toBe('')
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.stuResult.regions.head.summary).toBe('Verletzung, Blutung: Platzwunde')
    expect(store.context.verbosity).toBe(ProtocolVerbosity.NORMAL)
    expect(store.generatedProtocol).not.toContain('STU')
    expect(store.generatedProtocol).toContain('D: Wach, ZOPS orientiert; kein Schwindel.\nE: Temp. iO; keine Übelkeit.')
    expect(outputBlock(store, 'sampler')).toContain('Kopf: Verletzung, Blutung: Platzwunde.\nWS: ImmoAmpel Grün - keine Immobilisation erforderlich.')
    expect(store.generatedProtocol.match(/Platzwunde/g)).toHaveLength(1)
  })

  test('groups regional entries in saved order and preserves unassigned and legacy descriptions', () => {
    const store = setup()
    const description = 'ausführlicher Freitext '.repeat(15).trim()
    for (const region of Object.keys(stuRegions) as StuRegion[]) {
      store.doku.stu.injuries.push({ region, kinds: ['Wunde'], description: `Erste ${region}` })
      store.doku.stu.injuries.push({ region, kinds: ['Prellmarke'], description: `Zweite ${region}` })
    }
    store.doku.stu.injuries.push({ region: 'unspecified', kinds: ['Blutung'], description })
    store.doku.sampler.symptoms.trauma.injuries = ['Ältere Verletzung', '   ']
    const symptoms = outputBlock(store, 'sampler')
    for (const [region, label] of Object.entries(stuRegions)) {
      const heading = region === 'head' ? 'Kopf' : region === 'back' ? 'Rücken/WS' : label
      expect(symptoms).toContain(`${heading}: Wunde: Erste ${region}; Prellmarke: Zweite ${region}.`)
    }
    expect(symptoms).toContain(`Weitere Verletzungen: Blutung: ${description}; Ältere Verletzung.`)
    expect(symptoms).not.toContain('…')
    expect(store.generatedProtocol).not.toContain('STU:')
    expect(outputBlock(store, 'abcde')).not.toContain('Erste')
    expect(store.context.verbosity).toBe(ProtocolVerbosity.NORMAL)
  })

  test('keeps structured head findings in STU and merges injury descriptions with head history once', () => {
    const store = setup()
    store.doku.stu.injuries.push({ region: 'head', kinds: ['Wunde'], description: 'Stirn' })
    store.doku.stu.head.periorbital.value.left = true
    expect(store.stuResult.text).toBe('Kopf/Gesicht: Monokelhämatom li.')
    expect(outputBlock(store, 'sampler')).toContain('Kopf: Wunde: Stirn; Kopfverletzungsbefunde siehe STU.')
    const text = store.generatedProtocol
    expect(text.indexOf('C:')).toBeLessThan(text.indexOf('STU:'))
    expect(text.indexOf('STU:')).toBeLessThan(text.indexOf('D:'))
    expect(text.match(/Monokelhämatom/g)).toHaveLength(1)
    expect(text.match(/Wunde: Stirn/g)).toHaveLength(1)
    const head = store.doku.sampler.symptoms.trauma.head
    head.wasInitiallyUnconscious = true
    head.Amnesia = 'retrograd'
    expect(head.generateText()).toContain('Kopf: Wunde: Stirn; inital bewusstlos, retrograde Amnesie - mgl. SHT.')
    expect(outputBlock(store, 'sampler').match(/Kopf:/g)).toHaveLength(1)
    head.isInjured = true
    store.doku.stu.head.periorbital.value.left = false
    expect(store.generatedProtocol).not.toContain('STU')
    expect(head.generateText()).toContain('retrograde Amnesie')
  })

  test('retains explicit head negatives without inventing reassurance for an injury entry', () => {
    const store = setup()
    store.doku.stu.injuries.push({ region: 'head', kinds: ['Wunde'], description: 'Stirn' })
    const head = store.doku.sampler.symptoms.trauma.head
    head.isInjured = true
    head.documentNegatives = { injuryPlausible: true, initiallyUnconscious: true, headache: true }
    expect(head.generateText()).toBe('Kopf: Wunde: Stirn; initial nicht bewusstlos; keine Kopfschmerzen.\n')
    expect(head.generateText()).not.toMatch(/kein Anhalt SHT|keine plausible Kopfverletzung|siehe STU/)
  })

  test.each(['unexamined', 'unassessable'] as const)('preserves the %s regional gate and reports active limbs independently', status => {
    const store = setup()
    store.doku.stu.injuries.push({ region: 'head', kinds: ['Wunde'], description: 'Stirn' })
    store.doku.stu.head.periorbital.value.left = true
    store.doku.stu.regions.head = status
    expect(store.generatedProtocol).not.toMatch(/Stirn|Monokelhämatom|siehe STU/)
    store.setLimbInjured('armLeft', true)
    store.doku.stu.regions.limbs = status
    expect(outputBlock(store, 'sampler')).toContain('Arm li.: Verletzung')
    store.doku.stu.regions.head = 'examined'
    expect(outputBlock(store, 'sampler')).toContain('Kopf: Wunde: Stirn')
    expect(store.stuResult.text).toContain('Monokelhämatom')
  })

  test('retains pelvic score dependencies without creating an STU placeholder from an injury', () => {
    const store = setup()
    store.doku.stu.injuries.push({ region: 'pelvis', kinds: ['Wunde'], description: 'Beckenkamm' })
    const pelvis = store.doku.sampler.symptoms.trauma.pelvis
    expect(store.stuResult.text).toBe('')
    expect(store.stuResult.regions.pelvis.summary).toContain('sichtbare Verletzung')
    pelvis.hasHemodynamicInstability = true
    expect(store.stuResult.text).toBe('Becken: Schock; S-KIPS positiv.')
    expect(outputBlock(store, 'sampler')).toContain('Becken: Wunde: Beckenkamm.')
    pelvis.hasObviousInjuries = true
    expect(store.stuResult.text).toContain('Becken: sichtbare Verletzung; Schock; S-KIPS positiv.')
  })

  test('keeps back injury heights in Symptoms and explicit examination findings in STU', () => {
    const store = setup()
    store.doku.stu.injuries.push({ region: 'back', kinds: ['Wunde'], description: 'paravertebral' })
    store.doku.stu.backLevels.injury = ['LWS']
    expect(store.stuResult.text).toBe('')
    expect(outputBlock(store, 'sampler')).toContain('Rücken/WS: Wunde: paravertebral; Verletzungshöhe: LWS.')
    store.doku.stu.back.injury.value = true
    expect(store.stuResult.text).toBe('Rücken/WS: sichtbare Verletzung LWS.')
  })

  test('preserves entries and limb activation settings across reload and trauma switching', async () => {
    const store = setup()
    store.doku.stu.injuries.push({ region: 'head', kinds: ['Wunde'], description: 'Stirn' })
    store.doku.sampler.symptoms.trauma.injuries.push('Altangabe')
    store.setLimbInjured('armLeft', true)
    const injury = createLimbInjury()
    injury.location = 'Unterarm'
    injury.findings = ['Wunde']
    store.saveLimbInjury('armLeft', injury)
    const findingsId = `${injurySourceIds.armLeft}.findings`
    const dmsId = `${injurySourceIds.armLeft}.dmsIntact`
    store.setTextAreaBlockActive(findingsId, false)
    store.setTextAreaBlockActive(dmsId, false)
    const before = store.generatedProtocol
    expect(before).not.toMatch(/Unterarm|pDMS/)
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    expect(restored.generatedProtocol).toBe(before)
    restored.setTextAreaBlockActive(findingsId, true)
    expect(outputBlock(restored, 'sampler')).toContain('Unterarm li.: Wunde')
    expect(restored.generatedProtocol).not.toContain('pDMS')
    const limb = restored.doku.sampler.symptoms.trauma.limbs.armLeft
    limb.dms.state = 'gestoert'
    limb.dms.deficit = 'Taubheit'
    expect(outputBlock(restored, 'sampler')).toContain('Unterarm li.: Wunde\nArm li.: pDMS gestört (Taubheit)')
    restored.setTextAreaBlockActive(findingsId, false)
    expect(restored.generatedProtocol).not.toMatch(/Unterarm|Taubheit/)
    restored.setTextAreaBlockActive(findingsId, true)
    const activeReport = restored.generatedProtocol
    restored.setFlavor('trauma', false)
    expect(restored.generatedProtocol).not.toMatch(/Stirn|Altangabe|Unterarm|pDMS/)
    restored.setFlavor('trauma', true)
    expect(restored.generatedProtocol).toBe(activeReport)
  })
})
