import type { Protocol } from '@/types/protocol'
import type { UnwrapRef } from 'vue'
import { AssessedValue } from './input'
import { assessmentActive } from './assessment'
import { limbKeys, renderInjuredLimb } from '@/data/blocks/injuries'
import { renderBauchschmerzText } from '@/data/blocks/bauchschmerz'

export const stuRegions = {
  head: 'Kopf/Gesicht', neck: 'Hals/HWS', thorax: 'Thorax', abdomen: 'Abdomen',
  pelvis: 'Becken', limbs: 'Arme/Beine', back: 'Rücken/Wirbelsäule',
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

/** Additional STU findings. Existing ABCDE/SAMPLE findings remain at their canonical paths. */
export class StuExamination {
  initialized = false
  // Keep ownership across flavor switches and reloads until the user edits a finding.
  automaticSharedAssessments = { trachealDeviation: false, jugularVenousDistension: false, emphysema: false }
  limbInjuriesVersion = 1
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
  thorax = { penetrating: normal(), suckingWound: normal(), asymmetric: normal(), tenderness: normal(), crepitation: normal() }
  // Retain tenderness for saved-record compatibility; it is no longer evaluated or edited.
  abdomen = { penetrating: normal(), distended: normal(), tenderness: normal() }
  back = { injury: normal(), stepOff: normal(), tenderness: normal(), guarding: normal() }
  backLevels: Record<keyof StuExamination['back'], StuBackLevel[]> = { injury: [], stepOff: [], tenderness: [], guarding: [] }
  injuries: StuInjury[] = []
}

type ExamProtocol = Pick<UnwrapRef<Protocol>, 'stu' | 'flavors' | 'xAbcde' | 'xaBcde' | 'xabcDe' | 'xabcdE' | 'sampler' | 'textAreaBlocks'>
/** Text/positive describe STU examination output; card summaries also retain injury entries. */
export interface StuRegionResult { text: string; summary: string; positive: boolean }
export interface StuResult { hasPositiveFindings: boolean; text: string; regions: Record<StuRegion, StuRegionResult> }

export function sharedStuFindingActive(protocol: ExamProtocol, finding: 'neck' | 'emphysema'): boolean {
  if (!protocol.flavors.trauma || protocol.flavors.no_emergency_call || protocol.flavors.verlegung) return true
  if (finding === 'neck' || !protocol.stu.emphysemaLocations.length) return protocol.stu.regions.neck === 'examined'
  return protocol.stu.emphysemaLocations.some(site => protocol.stu.regions[site] === 'examined')
}

export type SharedStuFinding = keyof StuExamination['automaticSharedAssessments']

export function sharedStuFindings(protocol: ExamProtocol) {
  return {
    trachealDeviation: protocol.xAbcde.trachealDeviation,
    jugularVenousDistension: protocol.xaBcde.jugularVenousDistension,
    emphysema: protocol.xaBcde.emphysema,
  }
}

/** Initialize once; later activations restore only defaults still owned by Trauma. */
export function initializeStu(protocol: ExamProtocol): void {
  const automatic = protocol.stu.automaticSharedAssessments
  const findings = sharedStuFindings(protocol)
  for (const key of Object.keys(findings) as SharedStuFinding[]) {
    const finding = findings[key]
    if (finding.value) {
      automatic[key] = false
    } else if ((!protocol.stu.initialized || automatic[key]) && !finding.assessed) {
      finding.assessed = true
      automatic[key] = true
    }
  }
  protocol.stu.initialized = true
}

export function deactivateStu(protocol: ExamProtocol): void {
  const automatic = protocol.stu.automaticSharedAssessments
  const findings = sharedStuFindings(protocol)
  for (const key of Object.keys(findings) as SharedStuFinding[]) {
    const finding = findings[key]
    if (finding.value) automatic[key] = false
    else if (automatic[key]) finding.assessed = false
  }
}

export function hasStuHeadSigns(stu: ExamProtocol['stu']): boolean {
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

/** Injury entries keep their existing assessment gates, independently of STU output. */
export function regionalInjuryText(protocol: ExamProtocol, region: StuRegion): string {
  if (region !== 'limbs' && protocol.stu.regions[region] !== 'examined') return ''
  const parts = protocol.stu.injuries.filter(injury => injury.region === region).map(injuryText)
  if (parts.length && region === 'back') {
    const levels = stuBackLevels.filter(level => protocol.stu.backLevels.injury.includes(level)).join(', ')
    if (levels) parts.push(`Verletzungshöhe: ${levels}`)
  }
  return parts.join('; ')
}

/** Head entries are merged with head history; detailed limbs use their existing text blocks. */
export function injurySymptomsText(protocol: ExamProtocol): string {
  const additional = [
    ...protocol.stu.injuries.filter(injury => injury.region === 'unspecified').map(injuryText),
    ...protocol.sampler.symptoms.trauma.injuries.filter(text => text.trim()),
  ]
  return [
    ...Object.entries(stuRegions).filter(([region]) => region !== 'head').map(([region, label]) => {
      const text = regionalInjuryText(protocol, region as StuRegion)
      return text ? finishStuLine(`${region === 'back' ? 'Rücken/WS' : label}: ${text}`) : ''
    }),
    additional.length ? finishStuLine(`Weitere Verletzungen: ${additional.join('; ')}`) : '',
  ].filter(Boolean).join('\n')
}

/** Preserve injury-associated verbosity even though injury entries no longer trigger STU. */
export function hasInjuryEntries(protocol: ExamProtocol): boolean {
  return protocol.stu.injuries.some(injury => injury.region === 'unspecified' || injury.region === 'limbs'
    || protocol.stu.regions[injury.region] === 'examined')
    || protocol.sampler.symptoms.trauma.injuries.some(text => text.trim())
    || limbKeys.some(key => protocol.sampler.symptoms.trauma.limbs[key].isInjured)
}

/** Pure evaluation: never reads store.context, which itself depends on these findings. */
export function evaluateStu(protocol: ExamProtocol): StuResult {
  const stu = protocol.stu
  const trauma = protocol.sampler.symptoms.trauma
  const regions = {} as Record<StuRegion, StuRegionResult>
  for (const region of Object.keys(stuRegions) as StuRegion[]) {
    const status = stu.regions[region]
    if (region !== 'limbs' && status !== 'examined') {
      const text = status === 'unexamined' ? 'nicht untersucht' : 'nicht beurteilbar'
      regions[region] = { positive: false, text: '', summary: text }
      continue
    }
    const parts: string[] = []
    const abnormalParts: string[] = []
    let positive = false
    let incomplete = false
    const add = (text: string, abnormal = false, report = true) => {
      if (abnormal && text && report) parts.push(text)
      if (abnormal && text) abnormalParts.push(text)
      positive ||= abnormal && report
    }
    const bool = (value: AssessedValue<boolean>, yes: string) => {
      if (value.assessed) add(yes, value.value)
      else incomplete = true
    }
    for (const injury of stu.injuries.filter(value => value.region === region)) {
      add(injuryText(injury), true, false)
    }
    if (region === 'head') {
      for (const [label, value] of [['Ohr', stu.head.ear], ['Nase', stu.head.nose]] as const) {
        if (!value.assessed) { incomplete = true; continue }
        const { left, right } = value.value
        if (label === 'Nase' && left === right) {
          add(left === 'bloody' ? 'blutiger Ausfluss Nase' : 'Liquoraustritt Nase', left !== 'none')
        } else for (const side of ['left', 'right'] as const) {
          const discharge = value.value[side]
          add(`${label} ${side === 'left' ? 'li.' : 're.'}: ${discharge === 'bloody' ? 'blutiger Ausfluss' : 'Liquoraustritt'}`, discharge !== 'none')
        }
      }
      const orbital = stu.head.periorbital
      if (orbital.assessed) {
        const { left, right } = orbital.value
        add(left && right ? 'Brillenhämatom' : left ? 'Monokelhämatom li.' : 'Monokelhämatom re.', left || right)
      } else incomplete = true
      // These controls stay visible; an untouched negative does not imply a missing examination.
      if (stu.head.skullDeformity.assessed) bool(stu.head.skullDeformity, 'Schädeldeformität/Stufenbildung')
    }
    if (region === 'neck') {
      bool(stu.neck.tenderness, 'Druckschmerz NRS ≥ 5')
      bool(stu.neck.deformity, 'Deformität/Stufenbildung')
      bool(protocol.xaBcde.jugularVenousDistension, 'Halsvenenstauung')
      bool(protocol.xAbcde.trachealDeviation, 'Trachealverschiebung')
    }
    // One emphysema finding; report it once, even when both sites are selected.
    const activeSites = stu.emphysemaLocations.filter(site => stu.regions[site] === 'examined')
    const emphysemaRegion = activeSites.includes('neck') ? 'neck' : activeSites.includes('thorax') ? 'thorax' : stu.emphysemaLocations.length ? null : 'neck'
    if (region === emphysemaRegion) {
      const sites = activeSites.map(site => site === 'neck' ? 'Hals' : 'Thorax').join('/')
      bool(protocol.xaBcde.emphysema, `Hautemphysem${sites ? ` (${sites})` : ''}`)
    }
    if (region === 'thorax') {
      bool(stu.thorax.penetrating, 'penetrierende Verletzung')
      if (stu.thorax.penetrating.matches(true)) bool(stu.thorax.suckingWound, 'luftsaugende Thoraxwunde')
      bool(stu.thorax.asymmetric, 'asymmetrische Thoraxexkursion')
      bool(stu.thorax.tenderness, 'Druckdolenz')
      bool(stu.thorax.crepitation, 'Krepitation')
      add('Thoraxwandinstabilität', trauma.thorax.hasUnstableChestWall)
    }
    if (region === 'abdomen') {
      bool(stu.abdomen.penetrating, 'penetrierende Verletzung')
      bool(stu.abdomen.distended, 'aufgetrieben')
      if (protocol.xabcdE.abdominal.assessed) {
        const abdomen = protocol.xabcdE.abdominal.value
        add(abdomen.guarding ? `${abdomen.guarding === 'leichte' ? 'leichte ' : ''}Abwehrspannung` : '', !!abdomen.guarding)
        add(abdomen.peristalsis ? `Darmgeräusche ${abdomen.peristalsis}` : '', !!abdomen.peristalsis)
        if (assessmentActive(abdomen.assessment.pain, protocol)) {
          if (abdomen.pain !== 'keine') {
            const block = protocol.textAreaBlocks.bauchschmerz
            const details = block.active['bauchschmerz.symptoms'] !== false ? renderBauchschmerzText(block.details) : ''
            const severity = { '': '', minimal: 'minimal', leicht: 'leicht', mittel: 'mittel', stark: 'stark', maximal: 'maximal' }[block.details.severity]
            add(`${details || 'Bauchschmerzen'}${severity ? ` (${severity})` : ''}`, true)
          }
        } else incomplete = true
      } else incomplete = true
    }
    if (region === 'pelvis') {
      const pelvis = trauma.pelvis
      const injury = pelvis.hasObviousInjuries || stu.injuries.some(value => value.region === 'pelvis')
      add('sichtbare Verletzung', injury, pelvis.hasObviousInjuries)
      add('Spontanschmerz', pelvis.spontaneousPain)
      add('Druckschmerz', pelvis.pressurePain)
      add('Schock', pelvis.hasHemodynamicInstability)
      // Kinematics is context, not an independent positive examination finding.
      if (pelvis.hasHighEnergyMechanism) parts.push('passende Kinematik')
      const positiveSkips = pelvis.hasHemodynamicInstability && (pelvis.hasHighEnergyMechanism || injury || pelvis.spontaneousPain || pelvis.pressurePain)
      // Keep the derived score in the protocol; the card summarizes its underlying findings.
      if (positiveSkips) parts.push('S-KIPS positiv')
      positive ||= positiveSkips
    }
    if (region === 'limbs') {
      for (const key of limbKeys) add(renderInjuredLimb(key, trauma.limbs[key]), trauma.limbs[key].isInjured, false)
    }
    if (region === 'back') {
      for (const [key, label] of [
        ['tenderness', 'Druckschmerz NRS ≥ 5'],
        ['injury', 'sichtbare Verletzung'],
        ['stepOff', 'Deformität/Stufenbildung'],
        ['guarding', 'Muskelhartspann'],
      ] as const) {
        const levels = stuBackLevels.filter(level => stu.backLevels[key].includes(level)).join(', ')
        if (key === 'injury' && stu.injuries.some(injury => injury.region === 'back')) {
          if (levels) add(`Verletzungshöhe: ${levels}`, true, false)
          if (stu.back.injury.matches(true)) {
            parts.push(`${label}${levels ? ` ${levels}` : ''}`)
            positive = true
          }
        } else bool(stu.back[key], `${label}${levels ? ` ${levels}` : ''}`)
      }
    }
    const summary = abnormalParts.join('; ')
    regions[region] = {
      positive, text: positive ? parts.join('; ') : '',
      summary: summary ? summary.length > 110 ? `${summary.slice(0, 107)}…` : summary : incomplete ? 'Teilweise untersucht / nicht beurteilbar' : 'Unauffällig',
    }
  }
  return {
    hasPositiveFindings: Object.values(regions).some(region => region.positive),
    regions,
    text: [
      ...Object.entries(stuRegions).filter(([key]) => regions[key as StuRegion].positive)
        .map(([key, label]) => finishStuLine(`${key === 'back' ? 'Rücken/WS' : label}: ${regions[key as StuRegion].text}`)),
    ].filter(Boolean).join('\n'),
  }
}

function finishStuLine(text: string): string {
  return /[.!?]$/.test(text) ? text : `${text}.`
}

function injuryText(injury: StuInjury): string {
  return [injury.kinds.join(', '), injury.description.trim()].filter(Boolean).join(': ') || 'Verletzung'
}

/** Missing new fields in a historical record must not become retrospective normal findings. */
export function legacyStu(): StuExamination {
  const stu = new StuExamination()
  stu.initialized = true
  stu.limbInjuriesVersion = 0
  function unassess(value: unknown): void {
    if (!value || typeof value !== 'object') return
    if ('assessed' in value) (value as AssessedValue<unknown>).assessed = false
    else for (const child of Object.values(value)) unassess(child)
  }
  for (const value of [stu.head, stu.neck, stu.thorax, stu.abdomen, stu.back]) unassess(value)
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
        const state = dms.state === 'iO' || dms.state === 'gestoert' || dms.state === '' ? dms.state : 'unassessed'
        return [key, { ...limb, dms: { state: limb.isInjured ? state : '', deficit: limb.isInjured && typeof dms.deficit === 'string' ? dms.deficit : '' } }]
      })),
    } } },
  }
}
