import { injurySourceIds, limbKeys, renderInjuredLimb, renderIntactLimbDms } from '@/data/blocks/injuries'
import type { UnwrapRef } from 'vue'
import type { KopfschmerzBlockSourceState } from '@/types/blocks/kopfschmerz'
import { createKopfschmerzBlockState, KopfschmerzTextAreaBlock } from '@/data/blocks/kopfschmerz'
import type { IntoxicationBlockSourceState } from '@/types/blocks/intoxikation'
import { createIntoxicationBlockState, IntoxicationTextAreaBlock } from '@/data/blocks/intoxikation'
import type { Protocol } from '@/types/protocol'
import { assessmentActive } from '@/types/protocol/assessment'
import { TextAreaBlock, type TextAreaBlockField, type TextAreaBlockSourceState } from '@/types/blocks/text-area-block'
import type { SchwangerschaftBlockSourceState } from '@/types/blocks/schwangerschaft'
import { createSchwangerschaftBlockState, SchwangerschaftTextAreaBlock } from '@/data/blocks/schwangerschaft'
import type { SchwindelBlockSourceState } from '@/types/blocks/schwindel'
import { createSchwindelBlockState, SchwindelTextAreaBlock } from '@/data/blocks/schwindel'
import { createSehenBlockState, SehenTextAreaBlock, type SehenBlockSourceState } from '@/data/blocks/sehen'
import type { BauchschmerzBlockSourceState } from '@/types/blocks/bauchschmerz'
import { createBauchschmerzBlockState, BauchschmerzTextAreaBlock } from '@/data/blocks/bauchschmerz'
import type { ExcretionsBowelsBlockSourceState, ExcretionsUrinaryBlockSourceState } from '@/types/blocks/excretions'
import {
  createExcretionsBowelsBlockState, createExcretionsUrinaryBlockState,
  ExcretionsBowelsTextAreaBlock, ExcretionsUrinaryTextAreaBlock,
} from '@/data/blocks/excretions'

export type TextAreaBlockState = Record<string, TextAreaBlockSourceState> & {
  kopfschmerz: KopfschmerzBlockSourceState
  intoxikation: IntoxicationBlockSourceState
  schwangerschaft: SchwangerschaftBlockSourceState
  schwindel: SchwindelBlockSourceState
  sehen: SehenBlockSourceState
  excretions_bowel: ExcretionsBowelsBlockSourceState
  excretions_urinary: ExcretionsUrinaryBlockSourceState
  bauchschmerz: BauchschmerzBlockSourceState
}

type BlockSourceProtocol = Pick<UnwrapRef<Protocol>, 'flavors' | 'xAbcde' | 'xabcDe' | 'xabcdE' | 'textAreaBlocks' | 'sampler'>

export interface TextAreaBlockSource {
  id: string
  fields: TextAreaBlockField[]
  outputs: TextAreaBlock[]
  isAvailable: (protocol: BlockSourceProtocol) => boolean
  createState?: () => TextAreaBlockSourceState
  resolveState?: (protocol: BlockSourceProtocol) => TextAreaBlockSourceState
}

const verlegungFields: TextAreaBlockField[] = [
  { key: 'START', color: 'warning', customPlaceholder: 'z.B. FKH Coswig' },
  { key: 'ZIEL', color: 'success', customPlaceholder: 'z.B. FKH Coswig' },
]
const einweisungFields: TextAreaBlockField[] = [
  { key: 'ARZT', color: 'success', customPlaceholder: 'z.B. HA Wegner' },
  { key: 'ZIEL', color: 'warning', customPlaceholder: 'z.B. FKH Coswig' },
  { key: 'KRANKHEIT', color: 'primary', customPlaceholder: 'z.B. Thrombose' },
]

export const TEXT_AREA_BLOCK_SOURCES: readonly TextAreaBlockSource[] = [
  {
    id: 'verlegung', fields: verlegungFields,
    isAvailable: protocol => protocol.flavors.verlegung,
    outputs: [new TextAreaBlock('verlegung.situation', 'verlegung', 'situation',
      'Verlegung von <START> nach <ZIEL>.\n', verlegungFields, false, 'primary')],
  },
  {
    id: 'einweisung', fields: einweisungFields,
    isAvailable: protocol => protocol.flavors.einweisung,
    outputs: [new TextAreaBlock('einweisung.situation', 'einweisung', 'situation',
      'Einweisung <ARZT> nach <ZIEL> wg. <KRANKHEIT>.\n', einweisungFields, false, 'tertiary')],
  },
  {
    id: 'kopfschmerz', fields: [],
    isAvailable: protocol => assessmentActive(protocol.xabcDe.assessment.headache, protocol) && protocol.xabcDe.headache,
    createState: createKopfschmerzBlockState,
    outputs: [new KopfschmerzTextAreaBlock()],
  },
  {
    id: 'schwindel', fields: [],
    isAvailable: protocol => assessmentActive(protocol.xabcDe.assessment.dizziness, protocol) && protocol.xabcDe.dizziness === 'gerichteter',
    createState: createSchwindelBlockState,
    outputs: [new SchwindelTextAreaBlock()],
  },
  {
    id: 'sehen', fields: [],
    isAvailable: protocol => protocol.xabcDe.vision.matches(true),
    createState: createSehenBlockState,
    outputs: [new SehenTextAreaBlock()],
  },
  {
    id: 'excretions_bowel', fields: [],
    isAvailable: protocol => protocol.xabcdE.excretions.isAssessed && protocol.xabcdE.excretions.value.bowelAbnormalities,
    createState: createExcretionsBowelsBlockState,
    outputs: [new ExcretionsBowelsTextAreaBlock()],
  },
  {
    id: 'excretions_urinary', fields: [],
    isAvailable: protocol => protocol.xabcdE.excretions.isAssessed && protocol.xabcdE.excretions.value.urinaryAbnormalities,
    createState: createExcretionsUrinaryBlockState,
    outputs: [new ExcretionsUrinaryTextAreaBlock()],
  },
  {
    id: 'bauchschmerz', fields: [],
    isAvailable: protocol => protocol.xabcdE.abdominal.isAssessed && assessmentActive(protocol.xabcdE.abdominal.value.assessment.pain, protocol) && protocol.xabcdE.abdominal.value.pain !== 'keine',
    createState: createBauchschmerzBlockState,
    outputs: [new BauchschmerzTextAreaBlock()],
  },
  {
    id: 'schwangerschaft', fields: [],
    isAvailable: protocol => protocol.xabcdE.pregnancy.isAssessed && protocol.xabcdE.pregnancy.value,
    createState: createSchwangerschaftBlockState,
    outputs: [new SchwangerschaftTextAreaBlock()],
  },
  {
    id: 'intoxikation', fields: [],
    isAvailable: protocol => protocol.xabcDe.intoxication.assessed,
    createState: createIntoxicationBlockState,
    outputs: [new IntoxicationTextAreaBlock()],
  },
  ...limbKeys.map(key => ({
    id: injurySourceIds[key], fields: [],
    isAvailable: (protocol: BlockSourceProtocol) => protocol.flavors.trauma && protocol.sampler.symptoms.trauma.limbs[key].isInjured,
    resolveState: (protocol: BlockSourceProtocol) => ({
      values: {
        INJURY: renderInjuredLimb(key, protocol.sampler.symptoms.trauma.limbs[key], '\n'),
        INTACT_DMS: renderIntactLimbDms(key, protocol.sampler.symptoms.trauma.limbs[key]),
      },
      active: protocol.textAreaBlocks[injurySourceIds[key]].active,
    }),
    outputs: [
      new TextAreaBlock(`${injurySourceIds[key]}.findings`, injurySourceIds[key], 'sampler.symptoms.additionalSymptoms',
        '<INJURY>', [{ key: 'INJURY' }], false, 'warning'),
      new TextAreaBlock(`${injurySourceIds[key]}.dmsIntact`, injurySourceIds[key], 'sampler.symptoms.additionalSymptoms',
        '<INTACT_DMS>', [{ key: 'INTACT_DMS' }], false, 'warning'),
    ],
  })),
]

export function createTextAreaBlockSourceState(source: TextAreaBlockSource): TextAreaBlockSourceState {
  if (source.createState) return source.createState()
  return {
    values: Object.fromEntries(source.fields.map(field => [field.key, ''])),
    active: Object.fromEntries(source.outputs.map(output => [output.id, true])),
  }
}

export function createTextAreaBlockState(): TextAreaBlockState {
  return Object.fromEntries(TEXT_AREA_BLOCK_SOURCES.map(source => [source.id, createTextAreaBlockSourceState(source)])) as TextAreaBlockState
}

export function resolveTextAreaBlocks(protocol: BlockSourceProtocol) {
  return TEXT_AREA_BLOCK_SOURCES.filter(source => source.isAvailable(protocol)).flatMap(source =>
    source.outputs.flatMap(output => {
      const block = output.render(source.resolveState?.(protocol) ?? protocol.textAreaBlocks[source.id])
      if (block && source.id === 'bauchschmerz' && protocol.flavors.trauma) {
        return [{ ...block, target: 'stu.abdomen' }]
      }
      return block ? [block] : []
    }))
}
