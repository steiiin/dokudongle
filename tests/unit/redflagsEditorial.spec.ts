import { describe, expect, test } from 'vitest'
import { DATA_Redflags, DATA_Scenarios, DATA_Signals, DATA_Subscenarios } from '@/data/redflags'
import { TreatmentRedflags } from '@/types/protocol/treatment/treatmentRedflags'
import { searchRedflagEntries } from '@/utils/redflagSearch'
import { resolveRedflagScenario, selectRedflagTarget } from '@/utils/redflags'

const entries = [...DATA_Scenarios, ...DATA_Subscenarios]
const resolve = (scenarioId: string, subscenarioIds: string[] = []) => resolveRedflagScenario(DATA_Redflags, {
  scenarioId, subscenarioMode: 'selected', subscenarioIds,
})

describe('RedFlags editorial revision', () => {
  test.each([
    ['Gastrobeschwerden', 'gastrobeschwerden-bvo'],
    ['Gastritis', 'gastritis-bvo'],
    ['Epiglottitis', 'epiglottitis-verdacht-verweigerung'],
    ['Extrauteringravidität', 'extrauteringraviditaet-verdacht-verweigerung'],
    ['Schlauch- oder Beutelproblem am Harnkatheter', 'harnkatheter-aeusseres-versorgungsproblem-behoben-bvo'],
    ['Präsynkope / diffuse Kreislaufbeschwerden', 'praesynkope-kreislaufbeschwerden-bvo'],
    ['Hypertone Blutdruckentgleisung', 'blutdruckentgleisung-bvo-hyperton'],
    ['Hypotone Blutdruckentgleisung', 'blutdruckentgleisung-bvo-hypoton'],
    ['Synkope', 'synkope-bvo'],
    ['Ungeklärte Synkope', 'synkope-verweigerung'],
    ['Meteorismus', 'gastrobeschwerden-bvo-meteorismus'],
    ['Konjunktivitis', 'konjunktivitis-bekannt-bvo'],
    ['TIA', 'schlaganfall-tia-verweigerung'],
    ['CO-Exposition', 'kohlenmonoxidexposition-ohne-brand-verweigerung'],
    ['SPK', 'suprapubischer-katheter-disloziert-verweigerung'],
    ['VAC', 'unterdruck-wundtherapie-technisches-problem-vollstaendig-behoben-bvo'],
    ['Ellbogenverletzung', 'ellenbogen-unterarmverletzung-bvo'],
    ['Knöchelverletzung', 'sprunggelenkverletzung-bvo'],
  ])('keeps %s searchable and selects the intended entry', (query, expectedId) => {
    const match = searchRedflagEntries(entries, query).find(entry => entry.id === expectedId)
    expect(match).toBeDefined()
    const child = DATA_Subscenarios.find(entry => entry.id === expectedId)
    const selections = selectRedflagTarget(DATA_Redflags, [], {
      type: child ? 'subscenario' : 'scenario', id: expectedId,
    })
    expect(selections[0].scenarioId).toBe(child?.parentId ?? expectedId)
    if (child) expect(selections[0].subscenarioIds).toEqual([expectedId])
  })

  test('has distinct search terms and insertable symptom fragments', () => {
    for (const entry of entries) {
      const aliases = entry.name_alt!.split(',').map(term => term.trim().normalize('NFC').toLocaleLowerCase('de-DE'))
      expect(aliases.every(Boolean), entry.id).toBe(true)
      expect(new Set(aliases).size, entry.id).toBe(aliases.length)
    }
    for (const signal of DATA_Signals) {
      expect(signal.text, signal.id).toBe(signal.text.trim())
      expect(signal.text, signal.id).not.toMatch(/[,;:.!?\n\r]/u)
      expect(signal.text, signal.id).not.toMatch(/\b(?:112|Notruf|Rettungsdienst|sofort|aufsuchen|abklären)\b/iu)
    }
  })

  test('keeps universal warnings in parent-only, individual-child and all-child selections', () => {
    for (const parent of DATA_Scenarios) {
      const base = resolve(parent.id)
      const children = DATA_Subscenarios.filter(entry => entry.parentId === parent.id)
      const selections = [
        { scenarioId: parent.id, subscenarioMode: 'all' as const, subscenarioIds: [] },
        ...children.map(child => ({ scenarioId: parent.id, subscenarioMode: 'selected' as const, subscenarioIds: [child.id] })),
      ]
      for (const selection of selections) {
        const result = resolveRedflagScenario(DATA_Redflags, selection)
        expect(result.majorSignals, parent.id).toEqual(expect.arrayContaining([...base.majorSignals]))
        expect([...result.majorSignals, ...result.minorSignals], parent.id).toEqual(expect.arrayContaining([...base.minorSignals]))
        const majorIds = new Set(result.majorSignals.map(signal => signal.id))
        expect(result.minorSignals.some(signal => majorIds.has(signal.id)), parent.id).toBe(false)
        const texts = [...result.majorSignals, ...result.minorSignals].map(signal => signal.text)
        expect(new Set(texts).size, parent.id).toBe(texts.length)
      }
    }
  })

  test('keeps eye warnings while removing unsupported differential diagnoses', () => {
    // https://www.nhs.uk/conditions/conjunctivitis/ (reviewed 2026-12-29)
    const eye = resolve('konjunktivitis-bekannt-bvo')
    expect(eye.diagnoses).toEqual(['Konjunktivitis'])
    expect(eye.majorSignals.map(signal => signal.id)).toEqual(expect.arrayContaining([
      'augen__starke_augenschmerzen', 'sehstoerung__rasche_sehverschlechterung', 'augen__lichtscheu',
    ]))
    expect(resolve('schwindel-bvo', ['schwindel-bvo-drehschwindel']).diagnoses).toEqual(['Schwindel', 'Drehschwindel'])
    expect(resolve('blutdruckentgleisung-bvo', ['blutdruckentgleisung-bvo-hypoton']).diagnoses).toEqual(['Hypotonie'])
  })

  test('retains the additional vision warning without repeating inherited stroke symptoms', () => {
    // https://www.nhs.uk/conditions/stroke/symptoms/ (reviewed 2026-12-29)
    const result = resolve('akute-verwirrtheit-delir-verweigerung', ['gedaechtnisstoerung-amnesie-verweigerung'])
    const ids = result.majorSignals.map(signal => signal.id)
    expect(ids).toEqual(expect.arrayContaining([
      'neuro__neue_einseitige_schwaeche', 'neuro__neue_sprachstoerung', 'sehstoerungen',
      'neuro__erneute_gedaechtnisluecken', 'neuro__bewusstseinsstoerung',
    ]))
    expect(ids).not.toContain('neuro__fokale_ausfaelle')
    expect(ids).not.toContain('neuro__neue_bewusstlosigkeit')
    expect(ids).not.toContain('neuro__neue_verwirrtheit')
  })

  test('retains trauma-specific functional warnings alongside general pain and swelling', () => {
    const arm = resolve('stumpfe-extremitaetenverletzung-bvo', ['schulterverletzung-bvo'])
    expect(arm.majorSignals.map(signal => signal.id)).toEqual(expect.arrayContaining([
      'extremitaet__starke_rasch_zunehmende_schmerzen', 'extremitaet__neue_taubheit',
      'extremitaet__durchblutungszeichen', 'hand__kalte_blasse_finger',
    ]))
    expect(arm.minorSignals.map(signal => signal.id)).toEqual([
      'trauma__anhaltende_leichte_schmerzen', 'trauma__anhaltende_schwellung',
      'schulter__anhaltende_schwaeche_beim_heben',
    ])
    const dislocation = resolve('extremitaetenverletzung-schwer-verweigerung', ['gelenkluxation-verweigerung'])
    expect(dislocation.majorSignals.map(signal => signal.id)).toEqual(expect.arrayContaining([
      'extremitaet__zunehmende_schmerzen', 'extremitaet__sensomotorikstoerung', 'extremitaet__fehlstellung',
    ]))
  })

  test('keeps bleeding and sensory loss urgent and wound secretions in follow-up', () => {
    // https://www.nhs.uk/conditions/cuts-and-grazes/ (reviewed 2026-12-29)
    const wound = resolve('offene-wunde-oberflaechlich-bvo', ['schnittwunde-bvo'])
    expect(wound.majorSignals.map(signal => signal.id)).toEqual(expect.arrayContaining([
      'wunde__starke_anhaltende_blutung', 'extremitaet__sensomotorikstoerung',
    ]))
    const minorIds = wound.minorSignals.map(signal => signal.id)
    expect(minorIds).toContain('haut__eitriges_sekret')
    expect(minorIds).toContain('wunde__uebelriechendes_sekret')
    expect(minorIds).not.toContain('wunde__infektsekret')
  })

  test('preserves decisive severity, age and treatment-response thresholds', () => {
    // https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/
    // https://www.nhs.uk/conditions/head-injury-and-concussion/
    const hypo = resolve('hypoglykaemie-bvo')
    expect(hypo.majorSignals.map(signal => signal.text)).toContain('anhaltenden Unterzuckerungsbeschwerden trotz Zuckeraufnahme')
    expect(hypo.minorSignals.map(signal => signal.text)).toContain('wiederkehrender leichter Unterzuckerung mit vollständiger Erholung nach Zucker')
    const infant = resolve('fieber-saeugling-unter-drei-monaten-verweigerung')
    expect(infant.scenario.name).toContain('unter 3 Monaten')
    expect(infant.majorSignals.map(signal => signal.text)).toContain('Fieber ab 38 °C')
    const head = resolve('kopfprellung-bvo', ['kopfprellung-kind-bvo'])
    expect(head.majorSignals.map(signal => signal.id)).toEqual(expect.arrayContaining([
      'kopf__erbrechen_nach_stoss', 'neuro__bewusstseinsstoerung',
      'kopf__klare_fluessigkeit_nase_ohr', 'paediatrie__auffaelliges_verhalten_nach_kopfstoss',
    ]))
  })

  test('renders short refusal risks and keeps BvO risks without emitting them', () => {
    const flags = new TreatmentRedflags()
    flags.noTransportType = 'Verweigerung'
    flags.scenarioSelections = [{ scenarioId: 'abdominaltrauma-verweigerung', subscenarioMode: 'selected', subscenarioIds: [] }]
    const text = flags.getRedflagBlock()
    expect(text).toContain('Aufklärung bzgl. Bauchverletzung.')
    expect(text).toContain('wie inneren Blutungen, Bauchfellentzündung, bleibenden Organschäden oder dem Tod, weiterhin Transport/Behandlung verweigert.')
    flags.noTransportType = 'BvO'
    flags.scenarioSelections = [{ scenarioId: 'konjunktivitis-bekannt-bvo', subscenarioMode: 'selected', subscenarioIds: [] }]
    expect(flags.getResolvedContent().consequences).not.toEqual([])
    expect(flags.getRedflagBlock()).not.toContain('Konsequenzen')
  })
})
