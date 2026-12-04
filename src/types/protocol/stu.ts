import type { Protocol } from '@/types/protocol'
import type { UnwrapRef } from 'vue'
import { AssessedValue } from './input'
import { assessmentActive } from './assessment'
import { renderBauchschmerzText } from '@/data/blocks/bauchschmerz'

export const stuRegions = {
  head: 'Kopf/Gesicht', neck: 'Hals/HWS', thorax: 'Thorax', abdomen: 'Abdomen',
  pelvis: 'Becken (S-KIPS)', limbs: 'Arme/Beine', back: 'Rücken/Wirbelsäule',
} as const
export type StuRegion = keyof typeof stuRegions
export type StuStatus = 'examined' | 'unexamined' | 'unassessable'
export type Discharge = 'none' | 'bloody' | 'clear'
export const stuBackLevels = ['obere BWS', 'untere BWS', 'LWS', 'Kreuz-/Steißbein'] as const
export type StuBackLevel = typeof stuBackLevels[number]
export const stuInjuryKinds = ['Verletzung', 'Wunde', 'Blutung', 'Verbrennung', 'Prellmarke', 'Schwellung', 'Fehlstellung'] as const
export interface StuInjury {
  region: StuRegion | 'unspecified'
  kinds: string[]
  description: string
}
const normal = () => AssessedValue.assessed(false)
const sides = <T>(value: T) => AssessedValue.assessed({ left: value, right: value })
const thigh = () => ({ swelling: normal(), deformity: normal(), tenderness: normal(), instability: normal(), crepitation: normal() })

/** Additional STU findings. Existing ABCDE/SAMPLE findings remain at their canonical paths. */
export class StuExamination {
  initialized = false
  regions: Record<StuRegion, StuStatus> = {
    head: 'examined', neck: 'examined', thorax: 'examined', abdomen: 'examined',
    pelvis: 'examined', limbs: 'examined', back: 'examined',
  }
  head = {
    ear: sides<Discharge>('none'), nose: sides<Discharge>('none'), periorbital: sides(false),
    skullDeformity: AssessedValue.unassessed(false),
  }
  neck = { tenderness: normal(), deformity: normal() }
  emphysemaLocations: ('neck' | 'thorax')[] = []
  thorax = { penetrating: normal(), openWound: normal(), suckingWound: normal(), asymmetric: normal(), tenderness: normal(), crepitation: normal() }
  abdomen = { penetrating: normal(), distended: normal(), tenderness: normal() }
  thighs = { left: thigh(), right: thigh() }
  back = { injury: normal(), stepOff: normal(), tenderness: normal(), guarding: normal() }
  backLevels: Record<keyof StuExamination['back'], StuBackLevel[]> = { injury: [], stepOff: [], tenderness: [], guarding: [] }
  injuries: StuInjury[] = []
}

type ExamProtocol = Pick<UnwrapRef<Protocol>, 'stu' | 'flavors' | 'xAbcde' | 'xaBcde' | 'xabcDe' | 'xabcdE' | 'sampler' | 'textAreaBlocks'>
export interface StuRegionResult { text: string; summary: string; positive: boolean }
export interface StuResult { hasPositiveFindings: boolean; text: string; regions: Record<StuRegion, StuRegionResult> }

export function sharedStuFindingActive(protocol: ExamProtocol, finding: 'neck' | 'emphysema'): boolean {
  if (!protocol.flavors.trauma || protocol.flavors.no_emergency_call || protocol.flavors.verlegung) return true
  if (finding === 'neck' || !protocol.stu.emphysemaLocations.length) return protocol.stu.regions.neck === 'examined'
  return protocol.stu.emphysemaLocations.some(site => protocol.stu.regions[site] === 'examined')
}

/** Called once on activation, never from a getter or component mount. */
export function initializeStu(protocol: ExamProtocol): void {
  if (protocol.stu.initialized) return
  for (const value of [protocol.xAbcde.trachealDeviation, protocol.xaBcde.jugularVenousDistension, protocol.xaBcde.emphysema]) {
    if (!value.assessed && !value.value) value.assessed = true
  }
  protocol.stu.initialized = true
}

function hasStuHeadSigns(stu: ExamProtocol['stu']): boolean {
  if (stu.regions.head !== 'examined') return false
  const head = stu.head
  return head.skullDeformity.matches(true)
    || (head.periorbital.assessed && (head.periorbital.value.left || head.periorbital.value.right))
    || [head.ear, head.nose].some(value => value.assessed && (value.value.left !== 'none' || value.value.right !== 'none'))
}

/** Derive plausibility without changing the user's explicit injury selection. */
export function hasImplicitHeadInjury(protocol: ExamProtocol): boolean {
  return protocol.flavors.trauma && !protocol.flavors.no_emergency_call && !protocol.flavors.verlegung
    && hasStuHeadSigns(protocol.stu)
}

export function hasStuHeadFindings(protocol: ExamProtocol): boolean {
  return hasStuHeadSigns(protocol.stu)
    || (protocol.stu.regions.head === 'examined' && protocol.stu.injuries.some(injury => injury.region === 'head'))
}

/** Pure evaluation: never reads store.context, which itself depends on these findings. */
export function evaluateStu(protocol: ExamProtocol): StuResult {
  const stu = protocol.stu
  const trauma = protocol.sampler.symptoms.trauma
  const regions = {} as Record<StuRegion, StuRegionResult>
  for (const region of Object.keys(stuRegions) as StuRegion[]) {
    const status = stu.regions[region]
    if (status !== 'examined') {
      const text = status === 'unexamined' ? 'nicht untersucht' : 'nicht beurteilbar'
      regions[region] = { positive: false, text, summary: text }
      continue
    }
    const parts: string[] = []
    const abnormalParts: string[] = []
    let positive = false
    let incomplete = false
    const add = (text: string, abnormal = false) => {
      if (text) parts.push(text)
      if (abnormal && text) abnormalParts.push(text)
      positive ||= abnormal
    }
    const bool = (value: AssessedValue<boolean>, yes: string, no: string) => {
      if (value.assessed) add(value.value ? yes : no, value.value)
      else incomplete = true
    }
    for (const injury of stu.injuries.filter(value => value.region === region)) {
      add(injuryText(injury), true)
    }
    if (region === 'head') {
      for (const [label, value] of [['Ohr', stu.head.ear], ['Nase', stu.head.nose]] as const) {
        if (!value.assessed) { incomplete = true; continue }
        const { left, right } = value.value
        if (label === 'Nase' && left === right) {
          add(left === 'none' ? 'Nase frei' : left === 'bloody' ? 'blutiger Ausfluss Nase' : 'Liquoraustritt Nase', left !== 'none')
        } else if (left === 'none' && right === 'none') add('Ohren frei')
        else for (const side of ['left', 'right'] as const) {
          const discharge = value.value[side]
          add(`${label} ${side === 'left' ? 'li.' : 're.'}: ${discharge === 'none' ? 'frei' : discharge === 'bloody' ? 'blutiger Ausfluss' : 'Liquoraustritt'}`, discharge !== 'none')
        }
      }
      const orbital = stu.head.periorbital
      if (orbital.assessed) {
        const { left, right } = orbital.value
        add(left && right ? 'Brillenhämatom' : left ? 'Monokelhämatom li.' : right ? 'Monokelhämatom re.' : 'kein periorbitales Hämatom', left || right)
      } else incomplete = true
      // These controls stay visible; an untouched negative does not imply a missing examination.
      if (stu.head.skullDeformity.assessed) bool(stu.head.skullDeformity, 'Schädeldeformität/Stufenbildung', 'keine Schädeldeformität/Stufenbildung')
    }
    if (region === 'neck') {
      bool(stu.neck.tenderness, 'lokaler Druckschmerz (NRS ≥ 5)', 'kein lokaler Druckschmerz mit NRS ≥ 5')
      bool(stu.neck.deformity, 'Deformität/Stufenbildung', 'keine Deformität/Stufenbildung')
      bool(protocol.xaBcde.jugularVenousDistension, 'Halsvenenstauung', 'keine Halsvenenstauung')
      bool(protocol.xAbcde.trachealDeviation, 'Trachealverschiebung', 'keine Trachealverschiebung')
    }
    // One emphysema finding; report it once, even when both sites are selected.
    const activeSites = stu.emphysemaLocations.filter(site => stu.regions[site] === 'examined')
    const emphysemaRegion = activeSites.includes('neck') ? 'neck' : activeSites.includes('thorax') ? 'thorax' : stu.emphysemaLocations.length ? null : 'neck'
    if (region === emphysemaRegion) {
      const sites = activeSites.map(site => site === 'neck' ? 'Hals' : 'Thorax').join('/')
      bool(protocol.xaBcde.emphysema, `Hautemphysem (${sites || 'Lokalisation nicht näher bezeichnet'})`, 'kein Hautemphysem')
    }
    if (region === 'thorax') {
      bool(stu.thorax.penetrating, 'penetrierende Verletzung', 'keine penetrierende Verletzung')
      if (stu.thorax.penetrating.matches(true) || stu.thorax.suckingWound.matches(true)) add('offene Thoraxwunde', true)
      else bool(stu.thorax.openWound, 'offene Thoraxwunde', 'keine offene Thoraxwunde')
      bool(stu.thorax.suckingWound, 'luftsaugende Thoraxwunde', 'keine luftsaugende Thoraxwunde')
      bool(stu.thorax.asymmetric, 'asymmetrische Thoraxexkursion', 'symmetrische Thoraxexkursion')
      add(trauma.thorax.hasUnstableChestWall ? 'Thoraxwandinstabilität' : 'Thoraxwand in zwei Ebenen stabil', trauma.thorax.hasUnstableChestWall)
      bool(stu.thorax.tenderness, 'Druckdolenz', 'keine Druckdolenz')
      bool(stu.thorax.crepitation, 'Krepitation', 'keine Krepitation')
    }
    if (region === 'abdomen') {
      bool(stu.abdomen.penetrating, 'penetrierende Verletzung', 'keine penetrierende Verletzung')
      bool(stu.abdomen.distended, 'aufgetrieben', 'nicht aufgetrieben')
      bool(stu.abdomen.tenderness, 'Druckdolenz', 'keine Druckdolenz')
      if (protocol.xabcdE.abdominal.assessed) {
        const abdomen = protocol.xabcdE.abdominal.value
        add(abdomen.guarding ? `${abdomen.guarding === 'leichte' ? 'leichte ' : ''}Abwehrspannung` : 'weich', !!abdomen.guarding)
        add(abdomen.peristalsis ? `Darmgeräusche ${abdomen.peristalsis}` : 'Peristaltik unauffällig', !!abdomen.peristalsis)
        if (assessmentActive(abdomen.assessment.pain, protocol)) {
          if (abdomen.pain !== 'keine') {
            const block = protocol.textAreaBlocks.bauchschmerz
            const details = block.active['bauchschmerz.symptoms'] !== false ? renderBauchschmerzText(block.details) : ''
            const severity = { '': '', minimal: 'minimal', leicht: 'leicht', mittel: 'mittel', stark: 'stark', maximal: 'maximal' }[block.details.severity]
            add([details || 'Bauchschmerzen', severity ? `Schmerzstärke ${severity}` : ''].filter(Boolean).join('; '), true)
          } else add('kein spontaner Bauchschmerz')
        } else { add('Bauchschmerz nicht beurteilt'); incomplete = true }
      } else incomplete = true
    }
    if (region === 'pelvis') {
      const pelvis = trauma.pelvis
      const injury = pelvis.hasObviousInjuries || stu.injuries.some(value => value.region === 'pelvis')
      add(injury ? 'sichtbare Verletzung' : 'keine sichtbare Verletzung', injury)
      add(pelvis.spontaneousPain ? 'Spontanschmerz' : 'kein Spontanschmerz', pelvis.spontaneousPain)
      add(pelvis.pressurePain ? 'Druckschmerz' : 'kein Druckschmerz', pelvis.pressurePain)
      add(pelvis.hasHemodynamicInstability ? 'Schock' : 'kein Schock', pelvis.hasHemodynamicInstability)
      add(pelvis.hasHighEnergyMechanism ? 'passende Kinematik' : 'keine passende Kinematik')
      const positiveSkips = pelvis.hasHemodynamicInstability && (pelvis.hasHighEnergyMechanism || injury || pelvis.spontaneousPain || pelvis.pressurePain)
      add(`S-KIPS ${positiveSkips ? 'positiv' : 'negativ'}`, positiveSkips)
    }
    if (region === 'limbs') {
      const limbs = [
        ['Arm li.', trauma.limbs.armLeft], ['Arm re.', trauma.limbs.armRight],
        ['Bein li.', trauma.limbs.legLeft], ['Bein re.', trauma.limbs.legRight],
      ] as const
      const texts = limbs.map(([label, limb]) => {
        const state = limb.dms.state
        const detail = state === 'gestoert' ? `pDMS gestört${limb.dms.deficit.trim() ? ` (${limb.dms.deficit.trim()})` : ''}` : state === 'iO' ? 'pDMS intakt' : 'pDMS nicht beurteilbar'
        incomplete ||= state === ''
        return { label, text: `${limb.isInjured ? 'Verletzung; ' : ''}${detail}`, abnormal: state === 'gestoert' || limb.isInjured }
      })
      if (texts.every(value => value.text === texts[0].text)) add(`alle Extremitäten: ${texts[0].text}`, texts[0].abnormal)
      else texts.forEach(value => add(`${value.label}: ${value.text}`, value.abnormal))
      for (const side of ['left', 'right'] as const) {
        const prefix = `Oberschenkel ${side === 'left' ? 'li.' : 're.'}`
        const value = stu.thighs[side]
        for (const [key, label] of [['swelling', 'Schwellung'], ['deformity', 'Fehlstellung'], ['tenderness', 'Druckschmerz'], ['instability', 'Instabilität'], ['crepitation', 'Krepitation']] as const) {
          bool(value[key], `${prefix}: ${label}`, `${prefix}: ${key === 'tenderness' ? 'kein' : 'keine'} ${label}`)
        }
      }
    }
    if (region === 'back') {
      for (const [key, label, negative] of [
        ['injury', 'sichtbare Verletzung', 'keine sichtbare Verletzung'], ['stepOff', 'Stufenbildung', 'keine Stufenbildung'],
        ['tenderness', 'lokaler Druckschmerz (NRS ≥ 5)', 'kein lokaler Druckschmerz mit NRS ≥ 5'], ['guarding', 'Muskelhartspann', 'kein Muskelhartspann'],
      ] as const) {
        const levels = stuBackLevels.filter(level => stu.backLevels[key].includes(level)).join(', ')
        if (key === 'injury' && stu.injuries.some(injury => injury.region === 'back')) {
          if (levels) add(`Verletzungshöhe: ${levels}`)
        } else bool(stu.back[key], `${label} (${levels || 'Höhe nicht näher bezeichnet'})`, negative)
      }
    }
    const summary = abnormalParts.join('; ')
    regions[region] = {
      positive, text: parts.join('; ') || 'nicht untersucht',
      summary: summary ? summary.length > 110 ? `${summary.slice(0, 107)}…` : summary : incomplete ? 'Teilweise untersucht / nicht beurteilbar' : 'Unauffällig',
    }
  }
  const additional = [
    ...stu.injuries.filter(injury => injury.region === 'unspecified').map(injuryText),
    ...trauma.injuries.filter(text => text.trim()),
  ]
  return {
    hasPositiveFindings: Object.values(regions).some(region => region.positive) || additional.length > 0,
    regions,
    text: [
      ...Object.entries(stuRegions).map(([key, label]) => `${label}: ${regions[key as StuRegion].text}.`),
      additional.length ? `Weitere Verletzungen: ${additional.join('; ')}.` : '',
    ].filter(Boolean).join('\n'),
  }
}

function injuryText(injury: StuInjury): string {
  return [injury.kinds.join(', '), injury.description.trim()].filter(Boolean).join(': ') || 'Verletzung'
}

/** Missing new fields in a historical record must not become retrospective normal findings. */
export function legacyStu(): StuExamination {
  const stu = new StuExamination()
  stu.initialized = true
  function unassess(value: unknown): void {
    if (!value || typeof value !== 'object') return
    if ('assessed' in value) (value as AssessedValue<unknown>).assessed = false
    else for (const child of Object.values(value)) unassess(child)
  }
  for (const value of [stu.head, stu.neck, stu.thorax, stu.abdomen, stu.thighs, stu.back]) unassess(value)
  return stu
}

export function migrateStu(input: Record<string, unknown>): Record<string, unknown> {
  const record = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
  const sampler = record(input.sampler)
  const symptoms = record(sampler.symptoms)
  const trauma = { ...record(symptoms.trauma) }
  // Preserve explicit SHT negatives from the former STU location, including saved false values.
  const head = record(trauma.head)
  const legacyNegatives = record(record(record(input.stu).head).documentNegatives)
  const documentNegatives = { ...record(head.documentNegatives) }
  for (const key of ['injuryPlausible', 'initiallyUnconscious', 'headache']) {
    if (documentNegatives[key] === undefined && typeof legacyNegatives[key] === 'boolean') {
      documentNegatives[key] = legacyNegatives[key]
    }
  }
  if (Object.keys(documentNegatives).length) {
    trauma.head = { ...head, documentNegatives }
    input = { ...input, sampler: { ...sampler, symptoms: { ...symptoms, trauma } } }
  }
  if (input.stu) return input
  const pelvis = record(trauma.pelvis)
  const limbs = record(trauma.limbs)
  const stu = legacyStu()
  if (Array.isArray(trauma.injuries)) {
    stu.injuries = trauma.injuries.filter((value): value is string => typeof value === 'string' && !!value.trim())
      .map(description => ({ region: 'unspecified', kinds: [], description }))
  }
  return {
    ...input, stu,
    sampler: { ...sampler, symptoms: { ...symptoms, trauma: {
      ...trauma, injuries: [],
      pelvis: { ...pelvis, spontaneousPain: pelvis.spontaneousPain ?? pelvis.PelvisPainOccurence === 'spontan', pressurePain: pelvis.pressurePain ?? pelvis.PelvisPainOccurence === 'palpation' },
      limbs: Object.fromEntries(['armLeft', 'armRight', 'legLeft', 'legRight'].map(key => {
        const limb = record(limbs[key])
        const dms = record(limb.dms)
        const state = dms.state === 'iO' || dms.state === 'gestoert' ? dms.state : ''
        return [key, { ...limb, dms: { state: limb.isInjured ? state : '', deficit: limb.isInjured && typeof dms.deficit === 'string' ? dms.deficit : '' } }]
      })),
    } } },
  }
}
