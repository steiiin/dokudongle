import { describe, expect, test } from 'vitest'
import { DATA_Redflags, DATA_Scenarios, DATA_Subscenarios } from '@/data/redflags'
import { TreatmentRedflags } from '@/types/protocol/treatment/treatmentRedflags'
import { searchRedflagEntries } from '@/utils/redflagSearch'
import { resolveRedflagScenario, selectRedflagTarget } from '@/utils/redflags'

const groups = [
  { id: 'blutdruckentgleisung-bvo', children: [
    'blutdruckentgleisung-bvo-hyperton', 'blutdruckentgleisung-bvo-hypoton',
  ] },
  { id: 'schwindel-bvo', children: [
    'schwindel-bvo-diffus', 'schwindel-bvo-drehschwindel', 'schwindel-bvo-schwankschwindel',
  ] },
  { id: 'gastrobeschwerden-bvo', children: [
    'gastrobeschwerden-bvo-durchfall', 'gastrobeschwerden-bvo-meteorismus',
  ] },
]

const searchEntries = [
  ...DATA_Scenarios,
  ...DATA_Subscenarios.map(child => {
    const parent = DATA_Scenarios.find(entry => entry.id === child.parentId)!
    return { ...child, application: parent.application, category: parent.category,
      parentName: parent.name, parentNameAlt: parent.name_alt }
  }),
].filter(entry => entry.application === 'BvO')

const resolve = (scenarioId: string, subscenarioMode: 'all' | 'selected' = 'all', subscenarioIds: string[] = []) =>
  resolveRedflagScenario(DATA_Redflags, { scenarioId, subscenarioMode, subscenarioIds })

const content = (resolved: ReturnType<typeof resolve>) => ({
  majorSignalIds: resolved.majorSignals.map(signal => signal.id),
  minorSignalIds: resolved.minorSignals.map(signal => signal.id),
  diagnoses: resolved.diagnoses,
  consequences: resolved.consequences,
})

describe('BvO catalog coverage', () => {
  test.each([
    ['blutdruckentgleisung-bvo', 'kreislauf'], ['praesynkope-kreislaufbeschwerden-bvo', 'kreislauf'],
    ['schwindel-bvo', 'neuro'], ['gastrobeschwerden-bvo', 'gastro'], ['interkostalneuralgie-bvo', 'neuro'],
    ['hyperventilation-panikattacke-bvo', 'psych'], ['gastritis-bvo', 'gastro'],
    ['verkehrsunfall-ohne-beschwerden-bvo', 'trauma'],
    ['harnwegsinfekt-bvo', 'uro'], ['schleudertrauma-bvo', 'trauma'],
  ])('offers %s only for BvO in the intended category', (id, category) => {
    expect(DATA_Scenarios.find(entry => entry.id === id)).toMatchObject({ application: 'BvO', category })
  })

  test.each([
    ['Blutdruckentgleisung', 'blutdruckentgleisung-bvo'],
    ['Hypertonie', 'blutdruckentgleisung-bvo-hyperton'],
    ['Bluthochdruck', 'blutdruckentgleisung-bvo-hyperton'],
    ['Hypotonie', 'blutdruckentgleisung-bvo-hypoton'],
    ['niedriger Blutdruck', 'blutdruckentgleisung-bvo-hypoton'],
    ['Präsynkope', 'praesynkope-kreislaufbeschwerden-bvo'],
    ['diffuse Kreislaufbeschwerden', 'praesynkope-kreislaufbeschwerden-bvo'],
    ['Beinahe-Synkope', 'praesynkope-kreislaufbeschwerden-bvo'],
    ['Schwindel', 'schwindel-bvo'],
    ['diffuser Schwindel', 'schwindel-bvo-diffus'],
    ['Drehschwindel', 'schwindel-bvo-drehschwindel'],
    ['Schwankschwindel', 'schwindel-bvo-schwankschwindel'],
    ['Gastrobeschwerden', 'gastrobeschwerden-bvo'],
    ['Durchfall', 'gastrobeschwerden-bvo-durchfall'],
    ['Meteorismus', 'gastrobeschwerden-bvo-meteorismus'],
    ['Blähungen', 'gastrobeschwerden-bvo-meteorismus'],
    ['Interkostalneuralgie', 'interkostalneuralgie-bvo'],
    ['Intercostalneuralgie', 'interkostalneuralgie-bvo'],
    ['Hyperventilation', 'hyperventilation-panikattacke-bvo'],
    ['Panikattacke', 'hyperventilation-panikattacke-bvo'],
    ['Viraler Infekt', 'fieberhafter-infekt-leicht-bvo'],
    ['Gastritis', 'gastritis-bvo'],
    ['Magenschleimhautentzündung', 'gastritis-bvo'],
    ['Verkehrsunfall', 'verkehrsunfall-ohne-beschwerden-bvo'],
    ['PKW', 'verkehrsunfall-ohne-beschwerden-bvo'],
    ['Fahrrad', 'verkehrsunfall-ohne-beschwerden-bvo'],
    ['Motorrad', 'verkehrsunfall-ohne-beschwerden-bvo'],
    ['Bus', 'verkehrsunfall-ohne-beschwerden-bvo'],
  ])('finds the intended scenario for %s', (query, expectedId) => {
    expect(searchRedflagEntries(searchEntries, query).map(entry => entry.id)).toContain(expectedId)
  })

  test.each([
    ['Gastritis', 'gastritis-bvo'], ['Intercostalneuralgie', 'interkostalneuralgie-bvo'],
    ['Durchfall', 'gastrobeschwerden-bvo-durchfall'], ['Bus', 'verkehrsunfall-ohne-beschwerden-bvo'],
    ['Harnwegsinfekt', 'harnwegsinfekt-bvo'], ['Harnwegsinfektion', 'harnwegsinfekt-bvo'],
    ['HWI', 'harnwegsinfekt-bvo'], ['Blasenentzündung', 'harnwegsinfekt-bvo'],
    ['Zystitis', 'harnwegsinfekt-bvo'], ['Cystitis', 'harnwegsinfekt-bvo'],
    ['Schleudertrauma', 'schleudertrauma-bvo'], ['HWS-Distorsion', 'schleudertrauma-bvo'],
    ['HWS Distorsion', 'schleudertrauma-bvo'], ['Whiplash', 'schleudertrauma-bvo'],
  ])('ranks the intended result first for %s', (query, expectedId) => {
    expect(searchRedflagEntries(searchEntries, query)[0]?.id).toBe(expectedId)
  })

  test.each([
    {
      id: 'harnwegsinfekt-bvo',
      urgent: ['Fieber/Schüttelfrost', 'Schmerzen seitlich am Rücken', 'Harndrang ohne Blasenentleerung'],
      followUp: ['Brennen oder Schmerzen beim Wasserlassen', 'häufigem Harndrang'],
      specialist: 'Urologen',
    },
    {
      id: 'schleudertrauma-bvo',
      urgent: ['starken Nacken-/Rückenschmerzen', 'Gefühls- oder Bewegungsstörungen', 'Unsicherheit beim Stehen oder Gehen'],
      followUp: ['leichten Nackenschmerzen', 'leichten Kopfschmerzen'],
      specialist: 'Unfallchirurgen',
    },
  ])('separates urgent symptoms from follow-up advice in the BvO text for $id', ({ id, urgent, followUp, specialist }) => {
    const flags = new TreatmentRedflags()
    flags.noTransportType = 'BvO'
    flags.scenarioSelections = [{ scenarioId: id, subscenarioMode: 'selected', subscenarioIds: [] }]
    const text = flags.getRedflagBlock()
    const urgentLine = text.split('\n').find(line => line.includes('erneut Notruf/Vorstellung NFA'))!
    const followUpLine = text.split('\n').find(line => line.includes('Rücksprache'))!
    expect(urgentLine).toBeDefined()
    expect(followUpLine).toContain(`Hausarzt/${specialist}`)
    for (const symptom of urgent) {
      expect(urgentLine).toContain(symptom)
      expect(followUpLine).not.toContain(symptom)
    }
    for (const symptom of followUp) {
      expect(followUpLine).toContain(symptom)
      expect(urgentLine).not.toContain(symptom)
    }
    expect(text).not.toContain('Transport nicht gewünscht')
  })

  test.each(groups)('supports all, parent-only and direct child selection for $id', ({ id, children }) => {
    const parent = resolve(id, 'selected')
    expect(parent.includedSubscenarioIds).toEqual([])
    expect(parent.majorSignals.length).toBeGreaterThan(0)
    expect(resolve(id).includedSubscenarioIds).toEqual(children)
    expect(content(resolveRedflagScenario(DATA_Redflags, { scenarioId: id, subscenarioIds: [] })))
      .toEqual(content(resolve(id)))

    for (const childId of children) {
      const selections = selectRedflagTarget(DATA_Redflags,
        [{ scenarioId: id, subscenarioMode: 'all', subscenarioIds: [] }],
        { type: 'subscenario', id: childId })
      expect(selections).toEqual([{ scenarioId: id, subscenarioMode: 'selected', subscenarioIds: [childId] }])
      const selected = resolveRedflagScenario(DATA_Redflags, selections[0])
      expect(selected.includedSubscenarioIds).toEqual([childId])
      expect(selected.majorSignals).toEqual(expect.arrayContaining([...parent.majorSignals]))
    }
  })

  test.each([
    ['blutdruckentgleisung-bvo', 'blutdruckentgleisung-bvo-hyperton', 'Arterielle Hypertonie', 'Orthostatische Hypotonie'],
    ['blutdruckentgleisung-bvo', 'blutdruckentgleisung-bvo-hypoton', 'Orthostatische Hypotonie', 'Arterielle Hypertonie'],
    ['schwindel-bvo', 'schwindel-bvo-drehschwindel', 'Benigner paroxysmaler Lagerungsschwindel', 'Medikamentenbedingter Schwindel'],
    ['schwindel-bvo', 'schwindel-bvo-schwankschwindel', 'Medikamentenbedingter Schwindel', 'Benigner paroxysmaler Lagerungsschwindel'],
    ['gastrobeschwerden-bvo', 'gastrobeschwerden-bvo-durchfall', 'Akute Gastroenteritis', 'Meteorismus'],
    ['gastrobeschwerden-bvo', 'gastrobeschwerden-bvo-meteorismus', 'Meteorismus', 'Akute Gastroenteritis'],
  ])('does not include sibling explanations in %s / %s', (scenarioId, childId, included, excluded) => {
    const flags = new TreatmentRedflags()
    flags.noTransportType = 'BvO'
    flags.scenarioSelections = [{ scenarioId, subscenarioMode: 'selected', subscenarioIds: [childId] }]
    const text = flags.getRedflagBlock()
    expect(text).toContain(included)
    expect(text).not.toContain(excluded)
  })

  test('preserves Brechdurchfall content and reuses it without changing the generated text', () => {
    const previous = resolve('gastroenteritis-bvo')
    expect(content(previous)).toEqual({
      majorSignalIds: [
        'abdomen__starker_durchfall_mit_blut', 'abdomen__blutiges_erbrechen', 'abdomen__zunehmende_schmerzen',
        'stoffwechsel__fehlende_trinkfaehigkeit', 'kreislauf__neue_probleme', 'neuro__neue_verwirrtheit',
      ],
      minorSignalIds: ['abdomen__anhaltender_durchfall', 'infekt__anhaltendes_fieber'],
      diagnoses: ['Akute Gastroenteritis', 'Flüssigkeitsmangel', 'Elektrolytstörung'],
      consequences: ['zunehmender Austrocknung, Elektrolytstörungen oder Kreislaufproblemen'],
    })
    const current = resolve('gastrobeschwerden-bvo', 'selected', ['gastrobeschwerden-bvo-durchfall'])
    expect(content(current)).toEqual(content(previous))
    const flags = new TreatmentRedflags()
    flags.noTransportType = 'BvO'
    flags.scenarioSelections = [previous.selection]
    const originalText = flags.getRedflagBlock()
    expect(originalText).toContain('Akute Gastroenteritis')
    flags.scenarioSelections = [current.selection]
    expect(flags.getRedflagBlock()).toBe(originalText)
  })

  test('finds vehicle aliases on the traffic accident scenario without subscenarios', () => {
    const id = 'verkehrsunfall-ohne-beschwerden-bvo'
    expect(DATA_Subscenarios.filter(entry => entry.parentId === id)).toEqual([])
    expect(resolve(id).includedSubscenarioIds).toEqual([])
    expect(content(resolve(id))).toEqual(content(resolve(id, 'selected')))
    for (const query of [
      'PKW-Unfall', 'Autounfall', 'Verkehrsunfall mit PKW', 'Auffahrunfall',
      'Fahrradunfall', 'Fahrradsturz', 'Radunfall', 'Radfahrer', 'E-Bike-Unfall', 'Pedelec-Unfall',
      'Motorradunfall', 'Motorradsturz', 'Motorradfahrer', 'Kraftradunfall',
      'Busunfall', 'Omnibusunfall', 'Linienbusunfall', 'Reisebusunfall', 'Sturz im Bus',
    ]) {
      expect(searchRedflagEntries(searchEntries, query)[0]?.id, query).toBe(id)
    }
  })
})
