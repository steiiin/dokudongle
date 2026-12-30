import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import { useDokuStore } from '@/store/doku'
import { loadDokuState, saveDokuState } from '@/store/persistence'
import { evaluateStu, stuRegions } from '@/types/protocol/stu'
import { ProtocolVerbosity } from '@/types/protocol'
import { AssessedValue } from '@/types/protocol/input'
import AbcdeContainerCard from '@/views/doku/AbcdeContainerCard.vue'
import StuCard from '@/views/doku/stu/StuCard.vue'
import StuHead from '@/views/doku/stu/StuHead.vue'
import DodoItemModal from '@/components/ui/DodoItemModal.vue'
import AbcdeAirwayCard from '@/views/doku/abcde/AbcdeAirwayCard.vue'
import AbcdeBreathingCard from '@/views/doku/abcde/AbcdeBreathingCard.vue'
import AbcdeExposureCard from '@/views/doku/abcde/AbcdeExposureCard.vue'
import DodoExaminationItem from '@/components/examination/DodoExaminationItem.vue'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1, appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(),
  loadProtocolAuditEntries: vi.fn().mockResolvedValue([]), loadTemporaryProtocolState: vi.fn(),
  removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))

beforeEach(() => { setActivePinia(createPinia()); vi.clearAllMocks(); vi.mocked(loadDokuState).mockResolvedValue(null) })
function setup() { const store = useDokuStore(); store.doku.ident.age.timespan = 35; store.setFlavor('trauma', true); return store }
function outputBlock(store: ReturnType<typeof setup>, block: string) {
  return store.generatedOutput.spans.filter(span => span.block === block).map(span => store.generatedProtocol.slice(span.start, span.end)).join('')
}

describe('STU reporting', () => {
  test('omits normal STU and places only positive regions after C', () => {
    const store = setup()
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.stuResult.regions.limbs.summary).toBe('Unauffällig')
    expect(store.stuResult.text).toBe('')
    expect(outputBlock(store, 'abcde')).not.toContain('STU:')
    expect(outputBlock(store, 'sampler')).not.toContain('STU:')
    store.doku.stu.head.periorbital.value.left = true
    expect(store.stuResult.text).toBe('Kopf/Gesicht: Monokelhämatom li.')
    expect(store.context.verbosity).toBe(ProtocolVerbosity.NORMAL)
    const text = store.generatedProtocol
    expect(text.indexOf('C:')).toBeLessThan(text.indexOf('STU:'))
    expect(text.indexOf('STU:')).toBeLessThan(text.indexOf('D:'))
    expect(text.indexOf('D:')).toBeLessThan(text.indexOf('E:'))
    expect(outputBlock(store, 'sampler')).not.toContain('STU:')
    expect(outputBlock(store, 'abcde')).not.toContain('kein lokaler Druckschmerz mit NRS ≥ 5')
    expect(store.generatedOutput.spans.map(span => text.slice(span.start, span.end)).join('')).toBe(text)
  })

  test('keeps investigation gaps in UI summaries without reporting them or changing saved findings', () => {
    const store = setup()
    store.doku.stu.head.ear.value.left = 'bloody'
    store.doku.stu.head.nose.assessed = false
    store.doku.stu.neck.tenderness.value = true
    store.doku.stu.neck.tenderness.assessed = false
    store.doku.stu.regions.thorax = 'unexamined'
    store.doku.stu.thorax.penetrating.value = true
    store.doku.stu.regions.back = 'unassessable'
    store.doku.stu.back.guarding.value = true
    const saved = JSON.stringify(store.doku)
    expect(store.stuResult.text).toBe('Kopf/Gesicht: Ohr li.: blutiger Ausfluss.')
    expect(store.stuResult.regions.neck.summary).toBe('Teilweise untersucht / nicht beurteilbar')
    expect(store.stuResult.regions.thorax.summary).toBe('nicht untersucht')
    expect(store.stuResult.regions.back.summary).toBe('nicht beurteilbar')
    store.doku.stu.head.ear.value.left = 'none'
    expect(store.stuResult.text).toBe('')
    expect(store.generatedProtocol).not.toContain('STU:')
    store.doku.stu.head.ear.value.left = 'bloody'
    expect(JSON.stringify(store.doku)).toBe(saved)
  })

  test('keeps full legacy injury details and heights while shortening only the card summary', () => {
    const store = setup()
    const description = 'rechts paravertebral; ' + 'ausführlicher Freitext '.repeat(8).trim()
    store.doku.stu.injuries.push({ region: 'back', kinds: ['Wunde'], description })
    store.doku.stu.backLevels.injury = ['LWS', 'obere BWS']
    store.doku.stu.back.guarding.value = true
    store.doku.stu.backLevels.guarding = ['LWS']
    expect(store.stuResult.text).toBe('Rücken/WS: Muskelhartspann LWS.')
    expect(outputBlock(store, 'sampler')).toContain(`Rücken/WS: Wunde: ${description}; Verletzungshöhe: obere BWS, LWS.`)
    expect(store.stuResult.regions.back.summary.length).toBeLessThanOrEqual(110)
    expect(store.stuResult.regions.back.summary.endsWith('…')).toBe(true)
    expect(store.stuResult.text).not.toContain('…')
  })

  test.each([[true, false, 'Monokelhämatom li.'], [false, true, 'Monokelhämatom re.'], [true, true, 'Brillenhämatom']] as const)('maps orbital findings %s/%s', (left, right, expected) => {
    const store = setup()
    store.doku.stu.head.periorbital.value = { left, right }
    expect(store.generatedProtocol).toContain(expected)
    expect(store.generatedProtocol).not.toContain('kein Anhalt SHT')
    expect(store.generatedProtocol).not.toContain('SHT unwahrsch')
  })

  test('separates ear and nasal discharge and preserves side and nature', () => {
    const store = setup()
    store.doku.stu.head.ear.value.left = 'bloody'
    store.doku.stu.head.nose.value.right = 'clear'
    expect(store.generatedProtocol).toContain('Ohr li.: blutiger Ausfluss')
    expect(store.generatedProtocol).toContain('Nase re.: Liquoraustritt')
    expect(store.generatedProtocol).not.toContain('Gehörgänge/Nase frei')
  })

  test('every independent assessed boolean contributes a positive finding and can be excluded', () => {
    const store = setup()
    const stu = store.doku.stu
    const findings = [stu.head.skullDeformity, ...Object.values(stu.neck), ...Object.values(stu.thorax), ...Object.values(stu.abdomen), ...Object.values(stu.back)]
    for (const finding of findings.filter(value => value !== stu.thorax.suckingWound && value !== stu.abdomen.tenderness)) {
      finding.assessed = true
      finding.value = true
      expect(evaluateStu(store.doku).hasPositiveFindings).toBe(true)
      finding.assessed = false
      expect(evaluateStu(store.doku).hasPositiveFindings).toBe(false)
      finding.value = false
      finding.assessed = true
    }
  })

  test('uses shared neck findings once and keeps them when trauma is switched off and on', () => {
    const store = setup()
    store.doku.xAbcde.trachealDeviation.value = true
    store.doku.xaBcde.jugularVenousDistension.value = true
    store.doku.xaBcde.emphysema.value = true
    store.doku.stu.emphysemaLocations = ['neck', 'thorax']
    const text = store.generatedProtocol
    expect(text.match(/Trachealverschiebung/g)).toHaveLength(1)
    expect(text.match(/Halsvenenstauung/g)).toHaveLength(1)
    expect(text.match(/Hautemphysem/g)).toHaveLength(1)
    expect(store.context.isCritical).toBe(true)
    store.setFlavor('trauma', false)
    expect(store.generatedProtocol).not.toContain('STU:')
    expect(store.generatedProtocol).toContain('Trachea verschoben')
    expect(store.generatedProtocol).toContain('subkutanes Emphysem')
    store.setFlavor('trauma', true)
    expect(store.generatedProtocol).toBe(text)
  })

  test('B findings alone do not trigger positive STU', () => {
    const store = setup()
    store.doku.xaBcde.paradoxical = AssessedValue.assessed(true)
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(outputBlock(store, 'abcde')).toContain('paradoxe Atmung')
    expect(outputBlock(store, 'abcde')).not.toContain('STU:')
  })

  test('regional assessment governs shared findings and their derived criticality', () => {
    const store = setup()
    store.doku.xAbcde.trachealDeviation.value = true
    expect(store.context.isCritical).toBe(true)
    store.doku.stu.regions.neck = 'unexamined'
    expect(store.context.isCritical).toBe(false)
    expect(store.context.verbosity).toBe(ProtocolVerbosity.LOW)
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    store.doku.xaBcde.emphysema.value = true
    store.doku.stu.emphysemaLocations = ['neck', 'thorax']
    expect(store.stuResult.regions.thorax.text).toContain('Hautemphysem (Thorax)')
    expect(store.stuResult.hasPositiveFindings).toBe(true)
    store.doku.stu.regions.thorax = 'unassessable'
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.context.verbosity).toBe(ProtocolVerbosity.LOW)
  })

  test('specific wounds do not produce contradictory general negative findings', () => {
    const store = setup()
    store.doku.stu.thorax.penetrating.value = true
    store.doku.stu.thorax.suckingWound.value = true
    expect(store.stuResult.regions.thorax.text).toContain('luftsaugende Thoraxwunde')
    expect(store.stuResult.regions.thorax.text).not.toContain('offene Thoraxwunde')
    store.doku.stu.injuries.push({ region: 'back', kinds: ['Wunde'], description: 'rechts paravertebral' })
    expect(outputBlock(store, 'sampler')).toContain('Rücken/WS: Wunde: rechts paravertebral.')
    expect(store.stuResult.regions.back.text).toBe('')
    expect(store.stuResult.regions.back.text).not.toContain('keine sichtbare Verletzung')
  })

  test.each([
    { assessed: true, value: false },
    { assessed: false, value: true },
  ])('ignores hidden sucking-wound findings when penetration is $assessed/$value', penetrating => {
    const store = setup()
    const thorax = store.doku.stu.thorax
    Object.assign(thorax.penetrating, penetrating)
    const expected = store.stuResult.regions.thorax
    const output = store.generatedProtocol
    thorax.suckingWound.value = true
    expect(store.stuResult.regions.thorax).toEqual(expected)
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.generatedProtocol).toBe(output)
    thorax.suckingWound.assessed = false
    expect(store.stuResult.regions.thorax).toEqual(expected)
    expect(store.generatedProtocol).toBe(output)
    expect(output).not.toContain('luftsaugende Thoraxwunde')
  })

  test('reports applicable Thorax findings in UI order and respects sucking-wound assessment', () => {
    const store = setup()
    const thorax = store.doku.stu.thorax
    for (const finding of Object.values(thorax)) finding.value = true
    store.doku.sampler.symptoms.trauma.thorax.hasUnstableChestWall = true
    expect(store.stuResult.regions.thorax.text).toBe('penetrierende Verletzung; luftsaugende Thoraxwunde; asymmetrische Thoraxexkursion; Druckdolenz; Krepitation; Thoraxwandinstabilität')
    thorax.suckingWound.assessed = false
    expect(store.stuResult.regions.thorax.text).not.toContain('luftsaugende Thoraxwunde')
    thorax.suckingWound.assessed = true
    thorax.suckingWound.value = false
    expect(store.stuResult.regions.thorax.text).toContain('penetrierende Verletzung; asymmetrische Thoraxexkursion')
    expect(store.stuResult.regions.thorax.summary).not.toContain('luftsaugende Thoraxwunde')
  })

  test.each([true, false])('ignores legacy abdominal tenderness with assessed=%s in output and evaluation', assessed => {
    const store = setup()
    const before = store.generatedProtocol
    store.doku.stu.abdomen.tenderness.assessed = assessed
    store.doku.stu.abdomen.tenderness.value = true
    expect(store.stuResult.regions.abdomen.text).not.toContain('Druckdolenz')
    expect(store.stuResult.regions.abdomen.summary).toBe('Unauffällig')
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.generatedProtocol).toBe(before)
    store.doku.stu.thorax.tenderness.value = true
    expect(store.stuResult.regions.thorax.positive).toBe(true)
    expect(store.stuResult.regions.thorax.summary).toContain('Druckdolenz')
  })

  test('renders abdominal details once, honors activation and retains palpation findings when pain is disabled', () => {
    const store = setup()
    store.setStuAbdominalPainEnabled(true)
    store.doku.textAreaBlocks.bauchschmerz.details.quality = ['stechend']
    store.doku.textAreaBlocks.bauchschmerz.details.severity = 'stark'
    store.doku.xabcdE.abdominal.value.guarding = 'leichte'
    store.doku.stu.abdomen.tenderness.value = true
    store.doku.sampler.symptoms.additionalSymptoms.setText('Eigener Text bleibt.')
    expect(store.generatedProtocol.match(/stechend/g)).toHaveLength(1)
    expect(store.stuResult.regions.abdomen.text).toContain('(stark)')
    expect(outputBlock(store, 'sampler')).not.toContain('stechend')
    expect(outputBlock(store, 'sampler')).toContain('Eigener Text bleibt.')
    store.setTextAreaBlockActive('bauchschmerz.symptoms', false)
    expect(store.generatedProtocol).not.toContain('stechend')
    expect(store.generatedProtocol).toContain('Bauchschmerzen')
    store.setStuAbdominalPainEnabled(false)
    expect(store.doku.xabcdE.abdominal.value.guarding).toBe('leichte')
    expect(store.doku.stu.abdomen.tenderness.value).toBe(true)
    expect(store.generatedProtocol).not.toContain('schmerzfrei')
    expect(store.doku.textAreaBlocks.bauchschmerz.details.quality).toEqual([])
  })

  test.each([false, true])('S-KIPS requires shock=%s and an additional criterion, pains coexist independently', shock => {
    const store = setup()
    const pelvis = store.doku.sampler.symptoms.trauma.pelvis
    pelvis.hasHemodynamicInstability = shock
    expect(store.stuResult.regions.pelvis.text).not.toContain('S-KIPS')
    for (const key of ['hasHighEnergyMechanism', 'hasObviousInjuries', 'spontaneousPain', 'pressurePain'] as const) {
      pelvis[key] = true
      expect(store.stuResult.regions.pelvis.text.includes('S-KIPS positiv')).toBe(shock)
      expect(store.stuResult.regions.pelvis.text).not.toContain('S-KIPS negativ')
      expect(store.stuResult.regions.pelvis.summary).not.toContain('S-KIPS')
      pelvis[key] = false
    }
    pelvis.spontaneousPain = true
    pelvis.pressurePain = true
    expect(store.stuResult.regions.pelvis.text).toContain('Spontanschmerz; Druckschmerz')
    expect(store.generatedProtocol).toContain('Becken:')
    expect(store.generatedProtocol).not.toContain('Becken (S-KIPS)')
    expect(store.stuResult.hasPositiveFindings).toBe(true)
  })

  test('keeps kinematics as context without making it an independent positive finding', () => {
    const store = setup()
    store.doku.sampler.symptoms.trauma.pelvis.hasHighEnergyMechanism = true
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.stuResult.text).toBe('')
    store.doku.stu.head.periorbital.value.left = true
    expect(store.stuResult.text).not.toContain('Becken:')
    store.doku.sampler.symptoms.trauma.pelvis.hasHemodynamicInstability = true
    expect(store.stuResult.regions.pelvis.text).toBe('Schock; passende Kinematik; S-KIPS positiv')
  })

  test('renders pDMS only for active injured limbs', () => {
    const store = setup()
    const limbs = store.doku.sampler.symptoms.trauma.limbs
    store.setLimbInjured('armLeft', true)
    limbs.armLeft.dms.state = 'gestoert'
    limbs.armLeft.dms.deficit = 'Taubheit'
    expect(outputBlock(store, 'sampler')).toContain('Arm li.: Verletzung\nArm li.: pDMS gestört (Taubheit)')
    expect(store.stuResult.regions.limbs.summary).toContain('Arm li.: Verletzung; Arm li.: pDMS gestört (Taubheit)')
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    limbs.armLeft.dms.state = ''
    expect(store.generatedProtocol).not.toContain('pDMS nicht anwendbar')
    expect(store.generatedProtocol).not.toContain('Taubheit')
    store.setLimbInjured('armLeft', false)
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.stuResult.regions.limbs.text).toBe('')
  })

  test('keeps back heights with each finding and excludes unexamined regions', () => {
    const store = setup()
    store.doku.stu.back.tenderness.value = true
    store.doku.stu.back.stepOff.value = true
    store.doku.stu.backLevels.tenderness = ['obere BWS', 'LWS']
    expect(store.stuResult.regions.back.text).toContain('Druckschmerz NRS ≥ 5 obere BWS, LWS')
    expect(store.stuResult.regions.back.text).toContain('Deformität/Stufenbildung')
    store.doku.stu.regions.back = 'unexamined'
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.stuResult.regions.back.text).toBe('')
    expect(store.stuResult.regions.back.summary).toBe('nicht untersucht')
    store.doku.stu.regions.back = 'examined'
    expect(store.stuResult.hasPositiveFindings).toBe(true)
  })
})

describe('STU persistence and migration', () => {
  test('preserves legacy abdominal tenderness through loading and saving without reporting it', async () => {
    const tenderness = { assessed: true, value: true }
    vi.mocked(loadDokuState).mockResolvedValue({ schemaVersion: 1, doku: {
      flavors: { trauma: true },
      stu: { initialized: true, abdomen: { tenderness } },
    } })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    expect(store.doku.stu.abdomen.tenderness).toEqual(tenderness)
    expect(store.stuResult.regions.abdomen.text).not.toContain('Druckdolenz')
    expect(store.stuResult.regions.abdomen.positive).toBe(false)
    await store.persistToStorage()
    expect(vi.mocked(saveDokuState).mock.lastCall![0].doku.stu.abdomen.tenderness).toEqual(tenderness)
  })

  test.each(['examined', 'unexamined', 'unassessable'] as const)('ignores the removed wound field while preserving saved %s Thorax findings', async status => {
    const thorax = {
      penetrating: { assessed: false, value: true },
      suckingWound: { assessed: true, value: true },
      asymmetric: { assessed: false, value: false },
      tenderness: { assessed: true, value: false },
      crepitation: { assessed: true, value: false },
    }
    vi.mocked(loadDokuState).mockResolvedValue({ schemaVersion: 1, doku: {
      flavors: { trauma: true },
      stu: { initialized: true, regions: { thorax: status }, thorax: { ...thorax, openWound: { assessed: true, value: true } } },
    } })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    expect(store.doku.stu.regions.thorax).toBe(status)
    expect(store.doku.stu.thorax).toEqual(thorax)
    expect(store.doku.stu.thorax.penetrating).toBeInstanceOf(AssessedValue)
    expect(store.stuResult.regions.thorax.positive).toBe(false)
    expect(store.stuResult.regions.thorax.summary).not.toContain('Thoraxwunde')
    expect(store.generatedProtocol).not.toContain('Thoraxwunde')
    await store.persistToStorage()
    expect(vi.mocked(saveDokuState).mock.lastCall![0].doku.stu.thorax).not.toHaveProperty('openWound')
  })

  test.each(['neck', 'back'] as const)('roundtrips user-entered %s pain and its enabled symptom', async region => {
    const store = setup()
    store.doku.stu.regions[region] = 'unassessable'
    store.doku.stu[region].tenderness.assessed = false
    store.setStuSpineTenderness(region, true)
    const expected = store.generatedProtocol
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    expect(restored.doku.stu.regions[region]).toBe('examined')
    expect(restored.doku.stu[region].tenderness.matches(true)).toBe(true)
    expect(restored.doku.sampler.symptoms.trauma.spine.needPainTreatment).toBe(true)
    expect(restored.generatedProtocol).toBe(expected)
    await restored.newProtocol()
    expect(restored.doku.stu[region].tenderness.value).toBe(false)
    expect(restored.doku.sampler.symptoms.trauma.spine.needPainTreatment).toBe(false)
  })

  test.each(['examined', 'unexamined', 'unassessable'] as const)('loads saved %s positive pain without activating a symptom', async status => {
    vi.mocked(loadDokuState).mockResolvedValue({ schemaVersion: 1, doku: {
      flavors: { trauma: true },
      stu: {
        initialized: true, regions: { neck: status, back: status },
        neck: { tenderness: { assessed: true, value: true } },
        back: { tenderness: { assessed: false, value: true } },
      },
      sampler: { symptoms: { trauma: { spine: { needPainTreatment: false } } } },
    } })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    expect(store.doku.stu.regions.neck).toBe(status)
    expect(store.doku.stu.regions.back).toBe(status)
    expect(store.doku.stu.neck.tenderness.matches(true)).toBe(true)
    expect(store.doku.stu.back.tenderness.assessed).toBe(false)
    expect(store.doku.stu.back.tenderness.value).toBe(true)
    expect(store.doku.sampler.symptoms.trauma.spine.needPainTreatment).toBe(false)
  })

  test('roundtrips findings, statuses, injuries and history and resets new examinations', async () => {
    const store = setup()
    store.doku.stu.head.periorbital.value.right = true
    store.doku.stu.regions.back = 'unassessable'
    store.doku.stu.injuries.push({ region: 'thorax', kinds: ['Wunde', 'Blutung'], description: 'rechts lateral' })
    store.setLimbInjured('armLeft', true)
    store.doku.sampler.symptoms.trauma.limbs.armLeft.dms.state = 'gestoert'
    const expected = store.generatedProtocol
    await store.persistToStorage()
    vi.mocked(loadDokuState).mockResolvedValue(vi.mocked(saveDokuState).mock.lastCall![0])
    setActivePinia(createPinia())
    const restored = useDokuStore()
    await restored.hydrateFromStorage()
    expect(restored.generatedProtocol).toBe(expected)
    expect(restored.doku.stu.head.skullDeformity).toBeInstanceOf(AssessedValue)
    await restored.newProtocol()
    expect(restored.doku.stu.head.periorbital.value.right).toBe(false)
    expect(restored.doku.stu.injuries).toEqual([])
    expect(await restored.restoreProtocolFromHistory(restored.protocolHistory[0].id)).toBe(true)
    expect(restored.generatedProtocol).toBe(expected)
  })

  test.each(['spontan', 'palpation'])('migrates historical %s without inventing examinations or exposing stale pDMS', async pain => {
    vi.mocked(loadDokuState).mockResolvedValue({ schemaVersion: 1, doku: {
      flavors: { trauma: true },
      xaBcde: { jugularVenousDistension: { assessed: false, value: false } },
      sampler: { symptoms: { trauma: {
        pelvis: { PelvisPainOccurence: pain }, injuries: ['Platzwunde Stirn'],
        limbs: { armLeft: { isInjured: false, dms: { state: 'gestoert', deficit: 'alter Wert' } }, armRight: { isInjured: true, dms: { state: 'gestoert', deficit: 'aktuell' } } },
      } } },
    } })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    expect(store.doku.stu.head.ear.assessed).toBe(false)
    expect(store.doku.stu.head.skullDeformity.assessed).toBe(false)
    expect(store.stuResult.regions.head.summary).not.toBe('Unauffällig')
    expect(store.doku.sampler.symptoms.trauma.pelvis.spontaneousPain).toBe(pain === 'spontan')
    expect(store.doku.sampler.symptoms.trauma.pelvis.pressurePain).toBe(pain === 'palpation')
    expect(store.doku.stu.injuries).toEqual([{ region: 'unspecified', kinds: [], description: 'Platzwunde Stirn' }])
    expect(store.generatedProtocol).not.toContain('alter Wert')
    expect(store.generatedProtocol).toContain('aktuell')
    expect(store.generatedProtocol).not.toContain('kein Ausfluss')
    store.setFlavor('trauma', false)
    store.setFlavor('trauma', true)
    expect(store.doku.xaBcde.jugularVenousDistension.assessed).toBe(false)
  })

  test('a legacy injured limb without saved pDMS remains unassessed', async () => {
    vi.mocked(loadDokuState).mockResolvedValue({ schemaVersion: 1, doku: {
      flavors: { trauma: true }, sampler: { symptoms: { trauma: { limbs: { armLeft: { isInjured: true } } } } },
    } })
    const store = useDokuStore()
    await store.hydrateFromStorage()
    expect(store.stuResult.regions.limbs.text).toBe('')
    expect(outputBlock(store, 'sampler')).toContain('Arm li.: Verletzung')
    expect(store.generatedProtocol).not.toContain('pDMS')
  })
})

describe('STU UI integration', () => {
  const global = { renderStubDefaultSlot: true }
  test('renders only at trauma, directly between C and D, with seven region modals', () => {
    const store = setup()
    const wrapper = shallowMount(AbcdeContainerCard, { global })
    const card = wrapper.getComponent(StuCard)
    expect(card.element.previousElementSibling?.tagName).toBe('ABCDE-CIRCULATION-CARD-STUB')
    expect(card.element.nextElementSibling?.tagName).toBe('ABCDE-DISABILITY-CARD-STUB')
    wrapper.unmount()
    const stu = shallowMount(StuCard, { global })
    expect(stu.findAll('[data-stu-region]')).toHaveLength(7)
    expect(stu.get('[data-stu-region="head"]').getComponent(DodoItemModal).findComponent(StuHead).exists()).toBe(true)
    expect(stu.findAllComponents(DodoItemModal).map(modal => modal.props('label'))).toEqual(Object.values(stuRegions))
    stu.unmount()
    store.setFlavor('trauma', false)
    expect(shallowMount(AbcdeContainerCard, { global }).findComponent(StuCard).exists()).toBe(false)
  })

  test('removes overlapping controls but retains auscultation and paradoxical breathing under B', () => {
    setup()
    const ids = (component: typeof AbcdeAirwayCard) => {
      const wrapper = shallowMount(component, { global })
      const result = wrapper.findAllComponents(DodoExaminationItem).map(item => item.props('id'))
      wrapper.unmount()
      return result
    }
    expect(ids(AbcdeAirwayCard)).not.toContain('trachealDeviation')
    expect(ids(AbcdeBreathingCard)).not.toContain('jugularVenousDistension')
    expect(ids(AbcdeBreathingCard)).not.toContain('emphysema')
    expect(ids(AbcdeBreathingCard)).toContain('auscultation')
    expect(ids(AbcdeBreathingCard)).toContain('paradoxical')
    expect(ids(AbcdeExposureCard)).not.toContain('abdominal')
  })
})
