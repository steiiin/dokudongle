export const limbKeys = ['armLeft', 'armRight', 'legLeft', 'legRight'] as const
export type LimbKey = typeof limbKeys[number]
export type ArmKey = Extract<LimbKey, `arm${string}`>
export type LegKey = Extract<LimbKey, `leg${string}`>
export const limbLabels: Record<LimbKey, string> = {
  armLeft: 'Linker Arm', armRight: 'Rechter Arm', legLeft: 'Linkes Bein', legRight: 'Rechtes Bein',
}
export const injurySourceIds = {
  armLeft: 'injured_arm_left', armRight: 'injured_arm_right',
  legLeft: 'injured_leg_left', legRight: 'injured_leg_right',
} as const
export const armLocations = ['Schulter', 'Oberarm', 'Ellenbogen', 'Unterarm', 'Handgelenk', 'Hand'] as const
export const legLocations = ['Hüfte', 'Oberschenkel', 'Knie', 'Unterschenkel', 'Sprunggelenk', 'Fuß'] as const
export type InjuryLocation = '' | typeof armLocations[number] | typeof legLocations[number]
export const injuryFindings = ['Schmerz', 'Druckschmerz', 'Schwellung', 'Hämatom', 'Fehlstellung', 'Wunde', 'Bewegung eingeschränkt'] as const
export const additionalInjuryFindings = ['Krepitation', 'Abnorme Beweglichkeit/Instabilität', 'Sichtbarer Knochen'] as const
export type InjuryFinding = typeof injuryFindings[number] | typeof additionalInjuryFindings[number]
export const woundTypes = ['Schürfwunde', 'Schnittwunde', 'Riss-/Quetschwunde', 'Stichwunde', 'Bisswunde'] as const
export const deformityDescriptions = ['Verkürzung', 'Rotation', 'Achsabweichung'] as const
export const injurySuspicions = ['V. a. Fraktur', 'V. a. Luxation', 'V. a. Distorsion', 'V. a. Prellung', 'V. a. offene Fraktur'] as const
export const handParts = ['Handfläche', 'Handrücken', 'Finger'] as const
export const footParts = ['Vorfuß', 'Mittelfuß', 'Rückfuß/Ferse', 'Zehen'] as const

export interface LimbInjury {
  id: string
  location: InjuryLocation
  segment: '' | 'proximal' | 'mittig' | 'distal'
  part: string
  finger: string
  locationNote: string
  findings: InjuryFinding[]
  woundTypes: string[]
  woundOther: string
  woundNote: string
  deformity: string[]
  suspicions: string[]
  note: string
}

export function createLimbInjury(id: string = crypto.randomUUID()): LimbInjury {
  return { id, location: '', segment: '', part: '', finger: '', locationNote: '', findings: [],
    woundTypes: [], woundOther: '', woundNote: '', deformity: [], suspicions: [], note: '' }
}

export function hasSegment(location: InjuryLocation): boolean {
  return ['Oberarm', 'Unterarm', 'Oberschenkel', 'Unterschenkel'].includes(location)
}

function shortLimbLabel(key: LimbKey): string {
  return `${key.startsWith('arm') ? 'Arm' : 'Bein'} ${key.endsWith('Left') ? 'li.' : 're.'}`
}

export function renderLimbInjury(key: LimbKey, injury: LimbInjury): string {
  const location = injury.location
  const place = location ? `${location} ${key.endsWith('Left') ? 'li.' : 're.'}` : shortLimbLabel(key)
  const precision = [
    hasSegment(location) ? injury.segment : '',
    (location === 'Hand' && (handParts as readonly string[]).includes(injury.part)) || (location === 'Fuß' && (footParts as readonly string[]).includes(injury.part)) ? injury.part : '',
    location === 'Hand' && injury.part === 'Finger' ? injury.finger : '',
    injury.locationNote.trim(),
  ].filter(Boolean).join(', ')
  const findings = [...injuryFindings, ...additionalInjuryFindings].filter(value => injury.findings.includes(value)).join(', ')
  const details = [
    injury.findings.includes('Wunde') ? [...injury.woundTypes, injury.woundOther.trim(), injury.woundNote.trim()].filter(Boolean).join(', ') : '',
    injury.findings.includes('Fehlstellung') ? injury.deformity.join(', ') : '',
    injury.suspicions.join(', '), injury.note.trim(),
  ].filter(Boolean)
  return [`${place}${precision ? ` ${precision}` : ''}${findings ? `: ${findings}` : ''}`, ...details].join('; ')
}

export type LimbDmsState = '' | 'iO' | 'gestoert' | 'unassessed' | 'unassessable'
export interface InjuryLimb {
  isInjured: boolean
  injuries: LimbInjury[]
  dms: { state: LimbDmsState; deficit: string }
}

export function renderLimbDms(dms: InjuryLimb['dms']): string {
  if (dms.state === 'iO') return 'pDMS distal intakt'
  if (dms.state === 'gestoert') return `pDMS gestört${dms.deficit.trim() ? ` (${dms.deficit.trim()})` : ''}`
  if (dms.state === 'unassessed') return 'pDMS nicht erhoben'
  if (dms.state === 'unassessable') return 'pDMS nicht beurteilbar (Altangabe)'
  return 'pDMS nicht anwendbar'
}

export function renderInjuredLimb(key: LimbKey, limb: InjuryLimb, separator = '; '): string {
  if (!limb.isInjured) return ''
  const injuries = limb.injuries.map(injury => renderLimbInjury(key, injury))
  return [
    ...(injuries.length ? injuries : [`${shortLimbLabel(key)}: Verletzung`]),
    limb.dms.state === 'gestoert' ? `${shortLimbLabel(key)}: ${renderLimbDms(limb.dms)}` : '',
  ].filter(Boolean).join(separator)
}

/** Intact pDMS keeps its separately switchable Symptoms block. Abnormal pDMS accompanies the injury. */
export function renderIntactLimbDms(key: LimbKey, limb: InjuryLimb): string {
  return limb.isInjured && limb.dms.state === 'iO' ? `${shortLimbLabel(key)}: ${renderLimbDms(limb.dms)}` : ''
}
