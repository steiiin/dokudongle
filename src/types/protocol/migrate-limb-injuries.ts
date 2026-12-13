import { createLimbInjury, limbKeys, type InjuryFinding } from '@/data/blocks/injuries'

const record = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value)
  ? value as Record<string, unknown> : {}

/** Run after migrateStu, before hydration; deterministic IDs keep historical imports idempotent. */
export function migrateLimbInjuries(input: Record<string, unknown>): Record<string, unknown> {
  const stu = record(input.stu)
  if (stu.limbInjuriesVersion === 1) return input
  const sampler = record(input.sampler)
  const symptoms = record(sampler.symptoms)
  const trauma = record(symptoms.trauma)
  const limbs = record(trauma.limbs)
  const thighs = record(stu.thighs)
  const migrated = Object.fromEntries(limbKeys.map(key => {
    const limb = record(limbs[key])
    const dms = record(limb.dms)
    const injuries = Array.isArray(limb.injuries) ? [...limb.injuries] : []
    if (key === 'legLeft' || key === 'legRight') {
      const side = key === 'legLeft' ? 'left' : 'right'
      const thigh = record(thighs[side])
      const mapping: Record<string, InjuryFinding> = { swelling: 'Schwellung', deformity: 'Fehlstellung',
        tenderness: 'Druckschmerz', instability: 'Abnorme Beweglichkeit/Instabilität', crepitation: 'Krepitation' }
      const findings = Object.entries(mapping).flatMap(([field, label]) => {
        const value = record(thigh[field])
        return value.assessed === true && value.value === true ? [label] : []
      })
      const id = `legacy-thigh-${side}`
      if (findings.length && !injuries.some(injury => record(injury).id === id)) {
        injuries.push({ ...createLimbInjury(id), location: 'Oberschenkel', findings })
      }
    }
    // Independent abnormal pDMS was possible in the former STU. Keep it accessible.
    const isInjured = limb.isInjured === true || injuries.length > 0 || dms.state === 'gestoert'
    const state = dms.state === '' && stu.limbInjuriesVersion !== 0 ? 'unassessable' : dms.state ?? 'unassessed'
    return [key, { ...limb, isInjured, injuries, dms: { ...dms, state, deficit: dms.deficit ?? '' } }]
  }))
  return { ...input, stu: { ...stu, limbInjuriesVersion: 1 },
    sampler: { ...sampler, symptoms: { ...symptoms, trauma: { ...trauma, limbs: migrated } } } }
}
