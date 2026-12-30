import { migrateLimbInjuries } from '@/types/protocol/migrate-limb-injuries'
import { injurySourceIds, type LimbKey, type LimbInjury } from '@/data/blocks/injuries'
import { normalizeAuscultation } from '@/types/protocol/abcde/auscultation'
import { normalizeEcgFinding } from '@/types/protocol/abcde/ecg'
import { FirmwareUUID, DfuUUID } from '@/types/firmware'
import { decodeFirmwareInfo, isCompatibleFirmware } from '@/utils/dongle/dongle-firmware'
import { BleClient } from '@capacitor-community/bluetooth-le'
import { Capacitor } from '@capacitor/core'
import { Device as CapacitorDevice } from '@capacitor/device'
import { defineStore } from 'pinia'

import { toRaw, watch, type UnwrapRef } from 'vue'
import { protocolValues } from '@/utils/protocol-values'
import { useOutputSettingsStore } from '@/store/output-settings'
import { assembleOutputGroups, outputFromFragments, type GeneratedOutput, type OutputBlockId, type OutputGroupText, type OutputProgress } from '@/utils/separated-output'
import { resetQuickies } from '@/data/quickies'
import { discardReanimationSnapshot, setReanimation } from '@/store/reanimation'
import { TEXT_AREA_BLOCK_SOURCES, createTextAreaBlockSourceState, resolveTextAreaBlocks } from '@/data/blocks/text-area-blocks'
import { createKopfschmerzBlockState, normalizeKopfschmerzSeverity, clearUnavailableKopfschmerzQuality, WOUND_LOCATION } from '@/data/blocks/kopfschmerz'
import { createSchwindelBlockState } from '@/data/blocks/schwindel'
import { createSehenBlockState } from '@/data/blocks/sehen'
import { createIntoxicationBlockState, createIntoxicationSubstanceDetails, intoxicationBasisOptions, renderIntoxicationSummary } from '@/data/blocks/intoxikation'
import type { IntoxicationSubstance } from '@/types/blocks/intoxikation'
import { createSchwangerschaftBlockState } from '@/data/blocks/schwangerschaft'
import { createBauchschmerzBlockState } from '@/data/blocks/bauchschmerz'
import { createExcretionsBowelsBlockState, createExcretionsUrinaryBlockState, normalizeBowelBleeding, normalizeUrinaryDetails } from '@/data/blocks/excretions'
import { composeTextAreaText } from '@/types/blocks/text-area-block'
import {
  DOKU_SCHEMA_VERSION,
  ProtocolAuditEntry,
  type ProtocolHistoryEntry,
  type PersistedDokuState,
  appendProtocolAuditEntry,
  loadDokuState,
  loadProtocolAuditEntries,
  saveProtocolAuditEntries,
  loadTemporaryProtocolState,
  removeTemporaryProtocolState,
  saveDokuState,
} from '@/store/persistence'
import { stripNotSupported, textToHidEvents } from '@/utils/dongle/keymaps/keymap-german'
import { transmitDongleEvents } from '@/services/dongle-transmission'
import { AuditExport } from '@/plugins/audit-export'
import { decodeDongleConfig, encodeDongleConfig, withDongleTimeout } from '@/utils/dongle/dongle-config'
import { awaitBleOperation, disconnectDongle, dongleConnectionTimeout } from '@/utils/dongle/dongle-connection'
import { Device, DeviceConnection, DongleConfig, DONGLE_NAME_PREFIX, ServiceUUID, ConfigUUID } from '@/types/dongle'
import { Protocol, ProtocolContext, ProtocolCourse, ProtocolFlavors, ProtocolVerbosity, resetProtocol } from '@/types/protocol'
import { DisabilityNeuro, DisabilityPsych, DisabilityVision, ExposureAbdominal, ExposureExcretions } from '@/types/protocol/abcde'
import { isNonVerbalProtocol } from '@/types/protocol/assessment'
import { deactivateStu, evaluateStu, hasInjuryEntries, initializeStu, injurySymptomsText, migrateStu } from '@/types/protocol/stu'
import { EnhanceableText } from '@/types/protocol/input'
import { TreatmentRedflags } from '@/types/protocol/treatment/treatmentRedflags'
import { SampleContactsItem, SampleMedicationItem, spineCriterionPriority, type SpineCriterion } from '@/types/protocol/sample'

import { breakDoku, multiline, placeholder, prefix } from '@/utils/text'
import { textIf } from '@/utils/filter'
import { editPreview, hasPreviewEdits, hydratePreview, reconcilePreview, resolvePreviewConflict, resolvePreviewDifference, type PreviewDocument } from '@/utils/preview-document'

// ############################################################################

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hydrateOutputProgress(value: unknown): OutputProgress | null {
  if (!isRecord(value) || typeof value.revision !== 'string' || !Array.isArray(value.sentGroupIds)
    || !value.sentGroupIds.every(id => typeof id === 'string')) return null
  return { revision: value.revision, sentGroupIds: [...new Set(value.sentGroupIds as string[])] }
}

function hydrateLikeTemplate<T>(template: T, input: unknown): T {
  if (input === undefined) return template

  if (Array.isArray(template)) {
    if (!Array.isArray(input)) throw new Error('Invalid protocol array')
    return toPersistable(input) as T
  }

  if (isRecord(template)) {
    if (!isRecord(input)) throw new Error('Invalid protocol object')

    for (const key of Object.keys(template)) {
      const typedKey = key as keyof T
      ;(template as Record<string, unknown>)[key] = hydrateLikeTemplate(
        template[typedKey],
        input[key],
      ) as T[keyof T]
    }

    return template
  }

  if (template !== null && typeof input !== typeof template) throw new Error('Invalid protocol value')
  return input as T
}

// Ältere Datensätze enthalten Werte, aber keine ausdrückliche Auswahlabsicht. Diese nur aus gespeicherten
// Abweichungen vom Standard ableiten; neue Datensätze bewahren auch ausdrücklich normale oder inaktive Auswahlwerte.
function restoreAssessmentIntents(value: unknown, input: unknown, defaults: unknown): void {
  if (!isRecord(value) || !isRecord(defaults)) return
  const source = isRecord(input) ? input : {}
  if (isRecord(value.assessment)) {
    const intents = isRecord(source.assessment) ? source.assessment : {}
    for (const key of Object.keys(value.assessment)) {
      const intent = intents[key]
      if (intent === 'auto' || intent === 'active' || intent === 'inactive') {
        value.assessment[key] = intent
      } else {
        const finding = value[key]
        const entered = isRecord(finding) && typeof finding.active === 'boolean'
          ? finding.active
          : JSON.stringify(finding) !== JSON.stringify(defaults[key])
        value.assessment[key] = entered ? 'active' : 'auto'
      }
    }
  }
  for (const key of Object.keys(defaults)) {
    if (key !== 'assessment') restoreAssessmentIntents(value[key], source[key], defaults[key])
  }
}

function hydrateProtocol(input: unknown): Protocol | null {
  try {
    return hydrateProtocolUnchecked(input)
  } catch {
    return null
  }
}

function hydrateProtocolUnchecked(input: unknown): Protocol | null {
  if (!isRecord(input)) {
    return null
  }

  const legacyCourse = input.course
  // Ältere neurologische Befunde normalisieren, bevor ihre Klasseninstanzen wiederhergestellt werden.
  let normalizedInput = input
  if (isRecord(input.xabcDe)) {
    const disability = { ...input.xabcDe }
    const previousPsych = disability.psych
    const wrappedPsych = isRecord(previousPsych) && 'assessed' in previousPsych
    const psychInput = wrappedPsych ? previousPsych.value : previousPsych
    const psych = isRecord(psychInput) ? { ...psychInput } : {}
    const legacyPsychFields = {
      rass: 'psychRass',
      disorder: 'psychDisorder',
      hallucinations: 'psychHallucinations',
      delusions: 'psychDelusions',
      perseveration: 'psychPerseveration',
      behavioralChange: 'psychBehavioralChange',
    } as const

    for (const [key, legacyKey] of Object.entries(legacyPsychFields)) {
      if (psych[key] === undefined) psych[key] = disability[legacyKey]
    }
    // Demenz unter psych wiederherstellen, auch bei Datensätzen mit separater Beurteilung.
    const separateDementia = disability.dementia
    const migratedDementia = psych.dementia === undefined && separateDementia !== undefined
    if (psych.dementia === undefined) {
      psych.dementia = separateDementia === undefined
        ? disability.psychDementia
        : isRecord(separateDementia)
          ? separateDementia.assessed === true && separateDementia.value === true
          : separateDementia
    }
    disability.baseline = disability.baseline === undefined
      ? (psych.baseline === undefined ? disability.psychBaseline : psych.baseline)
      : disability.baseline
    delete psych.baseline
    disability.psych = wrappedPsych
      ? { ...previousPsych, assessed: previousPsych.assessed || (migratedDementia && psych.dementia === true), value: psych }
      : { assessed: hydrateLikeTemplate(new DisabilityPsych(), psych).hasAbnormalities, value: psych }

    const neuro = disability.neuro
    if (isRecord(neuro) && !('assessed' in neuro)) {
      const restoredNeuro = hydrateLikeTemplate(new DisabilityNeuro(), neuro)
      restoreAssessmentIntents(restoredNeuro, neuro, new DisabilityNeuro())
      disability.neuro = { assessed: restoredNeuro.hasAbnormalities, value: neuro }
    }
    if (isRecord(disability.headache)) {
      disability.assessment = {
        ...(isRecord(disability.assessment) ? disability.assessment : {}),
        headache: disability.headache.assessed === true ? 'active' : 'inactive',
      }
      disability.headache = disability.headache.assessed === true ? disability.headache.value : false
    }
    if (isRecord(disability.dizziness)) {
      disability.assessment = {
        ...(isRecord(disability.assessment) ? disability.assessment : {}),
        dizziness: disability.dizziness.assessed === true ? 'active' : 'inactive',
      }
      disability.dizziness = disability.dizziness.assessed === true ? disability.dizziness.value : 'kein'
    }
    if (typeof disability.bloodGlucose === 'string') {
      disability.bloodGlucose = { assessed: disability.bloodGlucose !== '', value: disability.bloodGlucose }
    }
    const intoxication = disability.intoxication
    if (isRecord(intoxication) && !('assessed' in intoxication) && typeof intoxication.active === 'boolean') {
      disability.intoxication = { assessed: intoxication.active, value: intoxication.value }
    }
    normalizedInput = { ...input, xabcDe: disability }
    // Sehstörungen aus dem bisherigen D-Modal in die Symptome-Blocksource übernehmen.
    const previousVision = disability.vision
    if (isRecord(previousVision) && isRecord(previousVision.value)) {
      const details = hydrateLikeTemplate(new DisabilityVision(), previousVision.value)
      disability.vision = {
        assessed: previousVision.assessed === true,
        value: Boolean(details.findingsText),
      }
      const blocks = isRecord(input.textAreaBlocks) ? input.textAreaBlocks : {}
      normalizedInput = {
        ...normalizedInput,
        textAreaBlocks: { ...blocks, sehen: blocks.sehen ?? { ...createSehenBlockState(), details } },
      }
    }
  }
  // Trachealverschiebung aus bisherigen B-Befunden nach A übernehmen.
  const previousBreathing = normalizedInput.xaBcde
  if (isRecord(previousBreathing)) {
    const airway = isRecord(normalizedInput.xAbcde) ? normalizedInput.xAbcde : {}
    const trachealDeviation = previousBreathing.trachealDeviation === undefined
      ? previousBreathing.hasTrachealDeviation
      : previousBreathing.trachealDeviation
    normalizedInput = {
      ...normalizedInput,
      xAbcde: {
        ...airway,
        trachealDeviation: airway.trachealDeviation === undefined ? trachealDeviation : airway.trachealDeviation,
      },
    }
  }
  if (isRecord(normalizedInput.xAbcde)) {
    const airway = normalizedInput.xAbcde
    const stridor = airway.stridor === undefined ? airway.hasStridor : airway.stridor
    const trachealDeviation = airway.trachealDeviation
    normalizedInput = {
      ...normalizedInput,
      xAbcde: {
        ...airway,
        stridor: typeof stridor === 'boolean' ? { assessed: stridor, value: stridor } : stridor,
        trachealDeviation: typeof trachealDeviation === 'boolean'
          ? { assessed: trachealDeviation, value: trachealDeviation } : trachealDeviation,
      },
    }
  }
  if (isRecord(normalizedInput.xaBcde)) {
    const breathing = { ...normalizedInput.xaBcde }
    breathing.auscultation = normalizeAuscultation(breathing.auscultation)
    const legacyBreathingFields = {
      accessoryMuscles: 'useAccessoryMuscles',
      retractions: 'hasRetractions',
      paradoxical: 'isParadoxical',
      jugularVenousDistension: 'hasJugularVenousDistension',
      emphysema: 'hasEmphysema',
    } as const
    for (const [key, legacyKey] of Object.entries(legacyBreathingFields)) {
      const finding = breathing[key] === undefined ? breathing[legacyKey] : breathing[key]
      breathing[key] = typeof finding === 'boolean' ? { assessed: finding, value: finding } : finding
    }
    normalizedInput = { ...normalizedInput, xaBcde: breathing }
  }
  if (isRecord(normalizedInput.xabCde)) {
    const circulation = normalizedInput.xabCde
    const edema = circulation.edema
    if (isRecord(edema) && edema.assessed === undefined && edema.value === undefined && typeof edema.grade === 'string') {
      normalizedInput = {
        ...normalizedInput,
        xabCde: {
          ...circulation,
          edema: { assessed: edema.grade !== 'keine Ödeme', value: edema },
        },
      }
    }
  }
  // EKG-Freitext vor der typgeprüften Objekt-Hydrierung verlustfrei übernehmen.
  if (isRecord(normalizedInput.xabCde) && isRecord(normalizedInput.xabCde.ecg)) {
    const circulation = normalizedInput.xabCde
    const ecg = circulation.ecg as Record<string, unknown>
    normalizedInput = {
      ...normalizedInput,
      xabCde: { ...circulation, ecg: { ...ecg, value: normalizeEcgFinding(ecg.value) } },
    }
  }
  // Einzelne Blutungsangaben aus älteren Protokollen vor der Array-Hydrierung übertragen.
  const sources = normalizedInput.textAreaBlocks
  const bowelSource = isRecord(sources) ? sources.excretions_bowel : undefined
  const bowelDetails = isRecord(bowelSource) ? bowelSource.details : undefined
  if (isRecord(sources) && isRecord(bowelSource) && isRecord(bowelDetails) && typeof bowelDetails.blood === 'string') {
    const legacyBlood = bowelDetails.blood
    normalizedInput = {
      ...normalizedInput,
      textAreaBlocks: {
        ...sources,
        excretions_bowel: {
          ...bowelSource,
          details: {
            ...bowelDetails,
            blood: legacyBlood === 'Blut am Klopapier' ? ['paper']
              : legacyBlood === 'Blut im Stuhl' || legacyBlood === 'Teerstuhl' ? ['mixed'] : [],
            bloodAmount: '',
            bloodColor: legacyBlood === 'Teerstuhl' ? 'schwarz' : '',
          },
        },
      },
    }
  }
  // Frühere Vertretungsangaben waren einzeln aktivierbare Untersuchungswerte.
  const savedSampler = normalizedInput.sampler
  if (isRecord(savedSampler) && isRecord(savedSampler.representation)) {
    const savedRepresentation = savedSampler.representation
    const unwrap = (value: unknown): unknown => isRecord(value) && 'assessed' in value
      ? (value.assessed === true ? value.value : undefined)
      : value
    const savedRepresentative = unwrap(savedRepresentation.representative)
    const representative = isRecord(savedRepresentative) && savedRepresentative.role === 'Rechtl. Betreuer'
      ? { ...savedRepresentative, role: 'Gesetzl. Betreuer' }
      : savedRepresentative
    normalizedInput = {
      ...normalizedInput,
      sampler: {
        ...savedSampler,
        representation: {
          representative,
          advanceDirective: unwrap(savedRepresentation.advanceDirective),
        },
      },
    }
  }
  // Die numerische Kopfschmerz-NRS vor der typgeprüften Hydrierung in Kategorien überführen.
  const headacheSources = normalizedInput.textAreaBlocks
  const headacheSource = isRecord(headacheSources) ? headacheSources.kopfschmerz : undefined
  const savedHeadacheDetails = isRecord(headacheSource) ? headacheSource.details : undefined
  if (isRecord(headacheSources) && isRecord(headacheSource) && isRecord(savedHeadacheDetails)) {
    normalizedInput = {
      ...normalizedInput,
      textAreaBlocks: {
        ...headacheSources,
        kopfschmerz: {
          ...headacheSource,
          details: { ...savedHeadacheDetails, severity: normalizeKopfschmerzSeverity(savedHeadacheDetails.severity) },
        },
      },
    }
  }
  normalizedInput = migrateLimbInjuries(migrateStu(normalizedInput))
  const hydratedProtocol = hydrateLikeTemplate(resetProtocol(), normalizedInput)
  // Das alte Feld unterschied Vormund und Betreuer nicht. Die Originalangabe erhalten,
  // ohne daraus eine konkrete Vertretungsbefugnis abzuleiten oder neue Daten zu ersetzen.
  const samplerInput = isRecord(normalizedInput.sampler) ? normalizedInput.sampler : {}
  // Die bisherige SHT-Auswahl in die gemeinsame Kopfschmerz-Lokalisation übernehmen.
  const symptomsInput = isRecord(samplerInput.symptoms) ? samplerInput.symptoms : {}
  const traumaInput = isRecord(symptomsInput.trauma) ? symptomsInput.trauma : {}
  const headInput = isRecord(traumaInput.head) ? traumaInput.head : {}
  const headacheDetails = hydratedProtocol.textAreaBlocks.kopfschmerz.details
  if (hydratedProtocol.flavors.trauma && headInput.headacheType === 'local' && headacheDetails.location.length === 0) {
    headacheDetails.location = [WOUND_LOCATION]
  }
  if (!hydratedProtocol.flavors.trauma) {
    headacheDetails.location = headacheDetails.location.filter(location => location !== WOUND_LOCATION)
  }
  const redflagsInput = isRecord(normalizedInput.redflags) ? normalizedInput.redflags : {}
  // Active legacy selections already identify the mode of their retained details.
  if (hydratedProtocol.redflags.noTransportType) {
    hydratedProtocol.redflags.lastNoTransportType = hydratedProtocol.redflags.noTransportType
  }
  const legacyAttendant = redflagsInput.attendant
  if (samplerInput.representation === undefined && isRecord(legacyAttendant)
    && legacyAttendant.active === true && typeof legacyAttendant.value === 'string' && legacyAttendant.value.trim()) {
    const representation = hydratedProtocol.sampler.representation
    representation.representative = {
      role: 'Sonstige',
      name: `${legacyAttendant.value} (Vormund/Betreuer – Altangabe)`,
      involvement: 'Anwesend',
    }
  }
  const representation = hydratedProtocol.sampler.representation
  representation.setRepresentativeRole(representation.representative.role)
  if (!representation.representative.involvement) representation.representative.involvement = 'Anwesend'
  representation.setDirectiveStatus(representation.advanceDirective.status)
  representation.setRestrictions(representation.advanceDirective.restrictions)
  hydratedProtocol.textAreaBlocks.excretions_bowel.details = normalizeBowelBleeding(
    hydratedProtocol.textAreaBlocks.excretions_bowel.details)
  hydratedProtocol.textAreaBlocks.excretions_urinary.details = normalizeUrinaryDetails(
    hydratedProtocol.textAreaBlocks.excretions_urinary.details)
  if (headacheDetails.onset !== 'schlagartig') {
    headacheDetails.peak = ''
  } else if (!headacheDetails.peak) {
    headacheDetails.peak = 'sofort'
  }
  if (headacheDetails.location.includes('gesamter Kopf')) {
    headacheDetails.location = ['gesamter Kopf']
    headacheDetails.side = ''
  }
  clearUnavailableKopfschmerzQuality(headacheDetails, hydratedProtocol.flavors.trauma)
  restoreAssessmentIntents(hydratedProtocol, normalizedInput, resetProtocol())

  // Die frühere E-Auswahl in die gemeinsame Schmerzskala übernehmen. Danach ist
  // pain nur noch der Schalter, damit gelöschte Severity nicht erneut migriert wird.
  const abdominal = hydratedProtocol.xabcdE.abdominal.value
  const abdominalDetails = hydratedProtocol.textAreaBlocks.bauchschmerz.details
  if (abdominal.pain === 'leichte' || abdominal.pain === 'starke') {
    if (!abdominalDetails.severity) {
      abdominalDetails.severity = abdominal.pain === 'leichte' ? 'leicht' : 'stark'
    }
    abdominal.pain = ''
  }

  if (legacyCourse === 1 || legacyCourse === 2) {
    hydratedProtocol.course = ProtocolCourse.TRANSPORT
    hydratedProtocol.flavors.verlegung = legacyCourse === 1
    hydratedProtocol.flavors.einweisung = legacyCourse === 2
  }

  for (const source of TEXT_AREA_BLOCK_SOURCES) {
    if (!source.isAvailable(hydratedProtocol)) {
      hydratedProtocol.textAreaBlocks[source.id] = createTextAreaBlockSourceState(source)
    }
  }

  if (!hydratedProtocol.xabcdE.excretions.value.catheterType) {
    hydratedProtocol.textAreaBlocks.excretions_urinary.details.catheterIssues = ''
  }

  hydratedProtocol.sampler.medication.PlanMedication = hydratedProtocol.sampler.medication.PlanMedication
    .map((item) => hydrateLikeTemplate(new SampleMedicationItem(), item))

  hydratedProtocol.sampler.contacts.contacts = hydratedProtocol.sampler.contacts.contacts
    .map((contact) => hydrateLikeTemplate(new SampleContactsItem(), contact))

  return hydratedProtocol
}

function toPersistable<T>(value: T): T {
  const rawValue = toRaw(value)

  if (Array.isArray(rawValue)) {
    return rawValue.map((entry) => toPersistable(entry)) as T
  }

  if (isRecord(rawValue)) {
    const plainObject: Record<string, unknown> = {}

    for (const key of Object.keys(rawValue)) {
      plainObject[key] = toPersistable(rawValue[key])
    }

    return plainObject as T
  }

  return rawValue
}


// Protokollklassen importieren vom Store abhängige Texthilfsfunktionen; erst nach dem Laden der Module initialisieren.
let emptyProtocolValues: string | undefined
function containsProtocolData(protocol: unknown): boolean {
  emptyProtocolValues ??= JSON.stringify(protocolValues(resetProtocol()))
  return JSON.stringify(protocolValues(protocol)) !== emptyProtocolValues
}

function clearProtocolEditingState(value: unknown): void {
  if (value instanceof EnhanceableText) {
    value.clearHistory()
    value.isEnhancing = false
  } else if (Array.isArray(value)) {
    value.forEach(clearProtocolEditingState)
  } else if (isRecord(value)) {
    Object.values(value).forEach(clearProtocolEditingState)
  }
}

function hydrateHistory(input: unknown): ProtocolHistoryEntry[] {
  if (!Array.isArray(input)) return []
  const ids = new Set<string>()
  return input.flatMap((entry): ProtocolHistoryEntry[] => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || !entry.id || ids.has(entry.id)
      || typeof entry.archivedAt !== 'string' || Number.isNaN(Date.parse(entry.archivedAt))) return []
    const doku = hydrateProtocol(entry.doku)
    if (!doku) return []
    clearProtocolEditingState(doku)
    ids.add(entry.id)
    return [{ id: entry.id, archivedAt: entry.archivedAt, doku, preview: hydratePreview(entry.preview) }]
  }).sort((a, b) => Date.parse(b.archivedAt) - Date.parse(a.archivedAt)).slice(0, 3)
}

function updateHistoryEntry(
  protocol: UnwrapRef<Protocol>, history: ProtocolHistoryEntry[], activeHistoryEntryId: string | null,
  preview: PreviewDocument | null = null,
): ProtocolHistoryEntry[] {
  const entry = history.find(entry => entry.id === activeHistoryEntryId)
  if (!entry) return history
  const doku = toPersistable(protocol)
  // Bei unverändertem Inhalt dieselbe Referenz beibehalten, damit das automatische Speichern
  // das Speicherabonnement nicht endlos erneut auslösen kann.
  if (JSON.stringify(toPersistable(entry.doku)) === JSON.stringify(doku)
    && JSON.stringify(entry.preview ?? null) === JSON.stringify(preview)) return history
  return history.map(item => item.id === entry.id ? { ...item, doku, preview: toPersistable(preview) } : item)
}

function archiveProtocol(
  protocol: UnwrapRef<Protocol>, history: ProtocolHistoryEntry[], activeHistoryEntryId: string | null,
  preserveId?: string,
  preview: PreviewDocument | null = null,
): ProtocolHistoryEntry[] {
  if (history.some(entry => entry.id === activeHistoryEntryId)) {
    return updateHistoryEntry(protocol, history, activeHistoryEntryId, preview)
  }
  if (!containsProtocolData(protocol) && !hasPreviewEdits(preview)) return history
  const next = [{
    id: crypto.randomUUID(),
    archivedAt: new Date().toISOString(),
    doku: toPersistable(protocol),
    preview: toPersistable(preview),
  }, ...history]
  // Das Öffnen des ältesten Eintrags darf den gerade zu bearbeitenden Eintrag nicht verdrängen.
  while (next.length > 3) {
    next.splice(next.findLastIndex(entry => entry.id !== preserveId), 1)
  }
  return next
}

// Vorgänge außerhalb des reaktiven Zustands einreihen. Die Speicherung liest den aktuellen Zustand,
// sobald sie an der Reihe ist; so kann eine vorgemerkte automatische Speicherung keine abgeschlossene Wiederherstellung überschreiben.
const storageQueues = new WeakMap<object, Promise<unknown>>()
const outputProgressObservers = new WeakSet<object>()
function serializeStorage<T>(store: object, operation: () => Promise<T>): Promise<T> {
  const pending = storageQueues.get(store) ?? Promise.resolve()
  const result = pending.then(operation)
  storageQueues.set(store, result.catch(() => undefined))
  return result
}

function persistedProtocolState(state: {
  doku: UnwrapRef<Protocol>
  preview: PreviewDocument | null
  protocolHistory: ProtocolHistoryEntry[]
  activeHistoryEntryId: string | null
  lastProtocolResetAt: string
  lastProtocolOpenedAt: string
  lastProtocolSentAt: string | null
  outputProgress?: OutputProgress | null
}): PersistedDokuState {
  return {
    schemaVersion: DOKU_SCHEMA_VERSION,
    outputProgress: state.outputProgress ? toPersistable(state.outputProgress) : null,
    updatedAt: new Date().toISOString(),
    lastProtocolResetAt: state.lastProtocolResetAt,
    lastProtocolOpenedAt: state.lastProtocolOpenedAt,
    lastProtocolSentAt: state.lastProtocolSentAt ?? undefined,
    doku: toPersistable(state.doku),
    preview: toPersistable(state.preview),
    protocolHistory: toPersistable(state.protocolHistory),
    activeHistoryEntryId: state.activeHistoryEntryId,
  }
}


function collectFreeformBlocks(value: unknown, prefix = '', result: Record<string, string> = {}): Record<string, string> {
  if (value instanceof EnhanceableText) {
    if (prefix) {
      result[prefix] = value.value
    }
    return result
  }

  if (Array.isArray(value)) {
    value.forEach((entry, index) => collectFreeformBlocks(entry, `${prefix}${prefix ? '.' : ''}${index}`, result))
    return result
  }

  if (isRecord(value)) {
    for (const key of Object.keys(value)) {
      collectFreeformBlocks(value[key], `${prefix}${prefix ? '.' : ''}${key}`, result)
    }
  }

  return result
}

function composedFreeformText(protocol: UnwrapRef<Protocol>): Record<string, string> {
  const freeform = collectFreeformBlocks(protocol)
  const blocks = resolveTextAreaBlocks(protocol)
  for (const target of new Set(blocks.map(block => block.target))) {
    freeform[target] = composeTextAreaText(freeform[target] ?? '', blocks.filter(block => block.target === target))
  }
  return freeform
}

function createProtocolAuditEntry(protocol: UnwrapRef<Protocol>, protocolText: string): ProtocolAuditEntry {
  return {
    id: crypto.randomUUID(),
    schemaVersion: DOKU_SCHEMA_VERSION,
    resetAt: new Date().toISOString(),
    protocolText,
    ...composedFreeformText(protocol),
    doku: toPersistable(protocol),
  }
}

function resetProtocolState(): Protocol {
  resetQuickies()
  return resetProtocol()
}

const AUTO_RESET_THRESHOLD_MS = 60 * 60 * 1000

export type AutoProtocolResetAction = 'none' | 'reset'
export type ProtocolAuditExportOutcome = 'downloaded' | 'cancelled' | 'empty' | 'busy' | 'cleanup-failed'

const LEGACY_ANDROID_MAX_SDK = 30

function connectionErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  const normalizedMessage = message.toLowerCase()

  if (normalizedMessage.includes('permission denied')) {
    return 'Die Bluetooth-Berechtigung fehlt. Bitte erlaube DokuDongle in den Android-Einstellungen den Zugriff auf Geräte in der Nähe.'
  }

  if (normalizedMessage.includes('location services disabled')) {
    return 'Bitte aktiviere die Android-Standortdienste und starte die Dongle-Suche anschließend erneut.'
  }

  if (normalizedMessage.includes('requestenable failed')) {
    return 'Bluetooth wurde nicht aktiviert. Bitte aktiviere Bluetooth und starte die Suche erneut.'
  }

  if (normalizedMessage.includes('no device found')) {
    return 'Kein DokuDongle gefunden. Prüfe, ob der Dongle eingeschaltet und in Reichweite ist.'
  }

  if (normalizedMessage.includes('ble is not supported') || normalizedMessage.includes('ble is not available')) {
    return 'Bluetooth Low Energy ist auf diesem Gerät nicht verfügbar.'
  }

  if (normalizedMessage.includes('timeout') || normalizedMessage.includes('zeitüberschreitung')) {
    return `Die Dongle-Verbindung hat zu lange gedauert. Bitte erneut verbinden. (${message})`
  }

  return 'Die Dongle-Suche ist fehlgeschlagen. Prüfe Bluetooth und die App-Berechtigung „Geräte in der Nähe“ und versuche es erneut.'
}

// ############################################################################

export const useDokuStore = defineStore('doku', {
  state: () => ({

    initialized: false,
    connection: {
      device: null,
      isConnecting: false,
      isConnected: false,
      lastError: null,
      failedConnectionAttempts: 0,
      isTransmitting: false,
      isSavingSettings: false,
      isUpdatingFirmware: false,
      firmware: null,
      firmwareStatus: 'unavailable',
      hasDfu: false,
      config: null,
      configStatus: 'unavailable',
      session: 0,
      transmissionCurrent: 0, transmissionLength: 0,
      transmissionAbortController: null,
      transmissionPaused: false,
      transmissionBlockPending: false,
      transmissionWaitingForDongle: false,
      transmissionReconnectCount: 0,
    } as DeviceConnection,

    doku: resetProtocolState(),
    preview: null as PreviewDocument | null,
    outputProgress: null as OutputProgress | null,
    protocolHistory: [] as ProtocolHistoryEntry[],
    activeHistoryEntryId: null as string | null,
    isProtocolChanging: false,
    isProtocolAuditExporting: false,
    lastProtocolResetAt: new Date().toISOString(),
    lastProtocolOpenedAt: new Date().toISOString(),
    lastProtocolSentAt: null as string | null,

  }),
  actions: {

    // Dongle
    async initDongle() {

      if (Capacitor.getPlatform() === 'android') {
        const deviceInfo = await CapacitorDevice.getInfo()

        if ((deviceInfo.androidSDKVersion ?? Number.MAX_SAFE_INTEGER) <= LEGACY_ANDROID_MAX_SDK) {
          const isLocationEnabled = await BleClient.isLocationEnabled()
          if (!isLocationEnabled) {
            await BleClient.openLocationSettings()
            throw new Error('Location services disabled.')
          }
        }
      }

      if (!this.initialized) {

        await BleClient.initialize({ androidNeverForLocation: true })
        BleClient.setDisplayStrings({
          scanning: 'Suche DokuDongle ...',
          cancel: 'Abbrechen',
          availableDevices: 'Gefundene Dongles',
          noDeviceFound: 'Kein Dongle gefunden',
        })
        this.initialized = true

      }

      if (Capacitor.getPlatform() === 'android') {
        const isBleEnabled = await BleClient.isEnabled()
        if (!isBleEnabled) {
          await BleClient.requestEnable()
        }
      }

    },

    dongleDisconnected(deviceId: string, session: number) {
      if (this.connection.device?.id !== deviceId || this.connection.session !== session) return
      ++this.connection.session
      this.connection.isConnected = false
      this.connection.config = null
      this.connection.configStatus = 'unavailable'
      this.connection.firmware = null
      this.connection.firmwareStatus = 'unavailable'
      this.connection.hasDfu = false
      if (this.connection.isTransmitting) this.connection.transmissionWaitingForDongle = true
    },

    async openDongleConnection(deviceId: string, timeout = dongleConnectionTimeout()) {
      const session = ++this.connection.session
      await awaitBleOperation(BleClient.connect(
        deviceId,
        () => this.dongleDisconnected(deviceId, session),
        { timeout },
      ), timeout)
      if (this.connection.session !== session || this.connection.device?.id !== deviceId) {
        throw new Error('Dongle-Verbindung wurde unterbrochen.')
      }
      this.connection.isConnected = true
      this.connection.failedConnectionAttempts = 0
    },

    async refreshDongleConfig() {
      const deviceId = this.connection.device?.id
      const session = this.connection.session
      if (!deviceId || !this.connection.isConnected || this.connection.isSavingSettings || this.connection.isUpdatingFirmware) return
      this.connection.config = null
      this.connection.configStatus = 'loading'
      const isCurrent = () => this.connection.device?.id === deviceId
        && this.connection.session === session && this.connection.isConnected
      try {
        const services = await withDongleTimeout(BleClient.getServices(deviceId), 3000)
        if (!isCurrent()) return
        const characteristic = services.find(service => service.uuid.toLowerCase() === ServiceUUID)
          ?.characteristics.find(characteristic => characteristic.uuid.toLowerCase() === ConfigUUID)
        if (!characteristic?.properties.read || !characteristic.properties.write) {
          this.connection.configStatus = 'unsupported'
          return
        }
        const config = decodeDongleConfig(await withDongleTimeout(
          BleClient.read(deviceId, ServiceUUID, ConfigUUID, { timeout: 3000 }), 3000,
        ))
        if (!isCurrent()) return
        this.connection.config = config
        this.connection.configStatus = 'ready'
        this.connection.device!.name = DONGLE_NAME_PREFIX + config.name
      } catch {
        if (isCurrent()) this.connection.configStatus = 'error'
      }
    },

    async refreshDongleFirmware() {
      const deviceId = this.connection.device?.id
      const session = this.connection.session
      if (!deviceId || !this.connection.isConnected || this.connection.isUpdatingFirmware) return
      this.connection.firmware = null
      this.connection.hasDfu = false
      this.connection.firmwareStatus = 'loading'
      const current = () => this.connection.device?.id === deviceId && this.connection.session === session && this.connection.isConnected
      try {
        const services = await withDongleTimeout(BleClient.getServices(deviceId), 3000)
        if (!current()) return
        this.connection.hasDfu = services.some(service => service.uuid.toLowerCase() === DfuUUID)
        const characteristic = services.find(service => service.uuid.toLowerCase() === ServiceUUID)
          ?.characteristics.find(characteristic => characteristic.uuid.toLowerCase() === FirmwareUUID)
        if (!characteristic?.properties.read) {
          this.connection.firmwareStatus = 'unsupported'
          return
        }
        const info = decodeFirmwareInfo(await withDongleTimeout(BleClient.read(deviceId, ServiceUUID, FirmwareUUID, { timeout: 3000 }), 3000))
        if (!current()) return
        this.connection.firmware = info
        this.connection.firmwareStatus = isCompatibleFirmware(info) ? 'ready' : 'unsupported'
      } catch {
        if (current()) this.connection.firmwareStatus = 'error'
      }
    },

    async connectDongle() {
      if (this.connection.isUpdatingFirmware || this.connection.isConnecting || this.connection.isSavingSettings || this.connection.isTransmitting) return
      this.connection.isConnecting = true
      this.connection.lastError = null
      let connected = false
      try {
        await this.initDongle()
        await this.checkConnection()
        if (this.connection.isConnected) {
          connected = true
          this.connection.failedConnectionAttempts = 0
          if (!this.connection.config) await this.refreshDongleConfig()
          await this.refreshDongleFirmware()
          return
        }

        const device = await BleClient.requestDevice({
          namePrefix: 'DokuDongle',
          optionalServices: [ ServiceUUID, DfuUUID ],
        })
        ++this.connection.session
        this.connection.config = null
        this.connection.configStatus = 'unavailable'
        this.connection.firmware = null
        this.connection.firmwareStatus = 'unavailable'
        this.connection.hasDfu = false
        this.connection.device = {
          id: device.deviceId,
          name: device.name ?? 'Unbekannt',
        } as Device

        await disconnectDongle(device.deviceId)
        await this.openDongleConnection(device.deviceId)
        connected = true
        await this.refreshDongleConfig()
        await this.refreshDongleFirmware()
      } catch (e) {
        if (!connected) ++this.connection.failedConnectionAttempts
        this.dongleDisconnected(this.connection.device?.id ?? '', this.connection.session)
        this.connection.isConnected = false
        this.connection.config = null
        this.connection.configStatus = 'unavailable'
        this.connection.firmware = null
        this.connection.firmwareStatus = 'unavailable'
        this.connection.hasDfu = false
        this.connection.lastError = connectionErrorMessage(e)
        console.error('could not connect to dongle', e)
      } finally {
        this.connection.isConnecting = false
      }
    },

    async updateDongleConfig(config: DongleConfig): Promise<boolean> {
      if (!this.isDongleConnected || !this.connection.config || this.connection.isSavingSettings
        || this.connection.isTransmitting || this.connection.isUpdatingFirmware) return false
      const requested = { ...config }
      const payload = encodeDongleConfig(requested)
      const deviceId = this.connection.device!.id
      // Vor dem ersten await sperren, auch bei programmatischen Aufrufen.
      this.connection.isSavingSettings = true
      this.connection.lastError = null
      try {
        await withDongleTimeout(BleClient.write(deviceId, ServiceUUID, ConfigUUID, payload, { timeout: 3000 }), 3000)
        await new Promise(resolve => setTimeout(resolve, 2000))

        const deadline = Date.now() + 15000
        while (Date.now() < deadline) {
          const attemptDeadline = Capacitor.getPlatform() === 'android' ? deadline : Math.min(deadline, Date.now() + 3000)
          const remaining = () => {
            const timeout = Math.min(3000, attemptDeadline - Date.now())
            if (timeout <= 0) throw new Error('Zeitüberschreitung beim Wiederverbinden.')
            return timeout
          }
          try {
            this.dongleDisconnected(deviceId, this.connection.session)
            await disconnectDongle(deviceId, { deadline: attemptDeadline })
            await this.openDongleConnection(deviceId, remaining())
            const session = this.connection.session
            const saved = decodeDongleConfig(await awaitBleOperation(
              BleClient.read(deviceId, ServiceUUID, ConfigUUID, { timeout: remaining() }), remaining(),
            ))
            if (session !== this.connection.session || !this.connection.isConnected) {
              throw new Error('Dongle-Verbindung wurde unterbrochen.')
            }
            this.connection.config = saved
            this.connection.configStatus = 'ready'
            this.connection.device!.name = DONGLE_NAME_PREFIX + saved.name
            await this.refreshDongleFirmware()
            return saved.name === requested.name && saved.keyGapMs === requested.keyGapMs
          } catch {
            this.dongleDisconnected(deviceId, this.connection.session)
            const pause = Math.min(500, deadline - Date.now())
            if (pause > 0) await new Promise(resolve => setTimeout(resolve, pause))
          }
        }
        throw new Error('Die gespeicherten Dongle-Einstellungen konnten nach dem Neustart nicht bestätigt werden.')
      } catch (error) {
        this.connection.lastError = error instanceof Error ? error.message : 'Dongle-Einstellungen konnten nicht gespeichert werden.'
        return false
      } finally {
        this.connection.isSavingSettings = false
      }
    },

    async checkConnection() {
      if (this.connection.isUpdatingFirmware) return
      const deviceId = this.connection.device?.id
      const session = this.connection.session
      try {
        await this.initDongle()
        const connected = await BleClient.getConnectedDevices([ ServiceUUID ])
        let isConnected = connected.some(device => device.deviceId === deviceId)
        if (isConnected && deviceId && Capacitor.getPlatform() === 'android') {
          // Android meldet systemweite Verbindungen, auch wenn deren lokaler
          // GATT-Client wegen Zeitüberschreitung geschlossen wurde. Nur einen nutzbaren App-Client übernehmen.
          try { await BleClient.getServices(deviceId) }
          catch { isConnected = false }
        }
        if (this.connection.session !== session || this.connection.device?.id !== deviceId) return
        this.connection.isConnected = isConnected
        if (isConnected) this.connection.failedConnectionAttempts = 0
        if (!this.connection.isConnected) {
          this.connection.config = null
          this.connection.configStatus = 'unavailable'
          this.connection.firmware = null
          this.connection.firmwareStatus = 'unavailable'
          this.connection.hasDfu = false
        }
      } catch (e) {
        console.warn('Bluetooth not available', e)
      }
    },

    // Protokoll
    observeOutputProgress() {
      if (outputProgressObservers.has(this)) return
      outputProgressObservers.add(this)
      watch(() => this.outputRevision, () => this.invalidateOutputProgress(), { flush: 'sync' })
    },
    invalidateOutputProgress() {
      if (this.outputProgress && this.outputProgress.revision !== this.outputRevision) {
        this.outputProgress = null
        this.lastProtocolSentAt = null
      }
    },
    async markOutputGroupSent(id: string, revision: string, protocol: UnwrapRef<Protocol>) {
      this.observeOutputProgress()
      await serializeStorage(this, async () => {
        if (this.doku !== protocol || revision !== this.outputRevision) return
        const groups = this.outputGroups.filter(group => group.text.trim())
        if (!groups.some(group => group.id === id)) return
        const outputProgress = { revision, sentGroupIds: [...new Set([...this.sentOutputGroupIds, id])] }
        const complete = groups.every(group => outputProgress.sentGroupIds.includes(group.id))
        const lastProtocolSentAt = complete ? new Date().toISOString() : null
        const protocolHistory = updateHistoryEntry(this.doku, this.protocolHistory, this.activeHistoryEntryId, this.previewDocument)
        await saveDokuState(persistedProtocolState({ ...this.$state, preview: this.previewDocument,
          outputProgress, lastProtocolSentAt, protocolHistory }))
        // Input can change while storage is busy. Never mark a different revision.
        if (this.doku !== protocol || revision !== this.outputRevision) return
        this.outputProgress = outputProgress
        this.lastProtocolSentAt = lastProtocolSentAt
        this.protocolHistory = protocolHistory
      })
    },
    reconcilePreview() {
      const next = this.previewDocument
      if (next !== this.preview) this.preview = next
      return next
    },
    editPreview(text: string) {
      this.preview = editPreview(this.reconcilePreview(), text)
    },
    resolvePreviewConflict(id: string, choice: 'user' | 'generated') {
      this.preview = resolvePreviewConflict(this.reconcilePreview(), id, choice)
    },
    resolvePreviewDifference(id: string, choice: 'user' | 'generated') {
      this.preview = resolvePreviewDifference(this.reconcilePreview(), id, choice)
    },
    async newProtocol() {
      if (this.isProtocolChanging) return
      this.isProtocolChanging = true
      try {
        await serializeStorage(this, async () => {
          const preview = this.previewDocument
          const next = {
            doku: resetProtocol(),
            preview: null,
            protocolHistory: archiveProtocol(this.doku, this.protocolHistory, this.activeHistoryEntryId, undefined, preview),
            activeHistoryEntryId: null,
            lastProtocolResetAt: new Date().toISOString(),
            lastProtocolOpenedAt: new Date().toISOString(),
            lastProtocolSentAt: null,
            outputProgress: null,
          }
          await appendProtocolAuditEntry(createProtocolAuditEntry(this.doku, preview.text))
          await saveDokuState(persistedProtocolState(next))
          resetQuickies()
          discardReanimationSnapshot(this.doku)
          this.$patch(state => Object.assign(state, next))
        })
      } finally {
        this.isProtocolChanging = false
      }
    },
    async restoreProtocolFromHistory(id: string): Promise<boolean> {
      if (this.isProtocolChanging) return false
      this.isProtocolChanging = true
      try {
        return await serializeStorage(this, async () => {
          if (!this.protocolHistory.some(entry => entry.id === id)) return false
          const protocolHistory = archiveProtocol(this.doku, this.protocolHistory, this.activeHistoryEntryId, id, this.previewDocument)
          const entry = protocolHistory.find(entry => entry.id === id)
          const doku = entry && hydrateProtocol(toPersistable(entry.doku))
          if (!doku) return false
          clearProtocolEditingState(doku)
          const next = {
            doku,
            preview: hydratePreview(entry.preview),
            protocolHistory,
            activeHistoryEntryId: id,
            lastProtocolResetAt: new Date().toISOString(),
            lastProtocolOpenedAt: new Date().toISOString(),
            lastProtocolSentAt: null,
            outputProgress: null,
          }
          await saveDokuState(persistedProtocolState(next))
          resetQuickies()
          discardReanimationSnapshot(this.doku)
          this.$patch(state => Object.assign(state, next))
          return true
        })
      } finally {
        this.isProtocolChanging = false
      }
    },
    setLimbInjured(key: LimbKey, enabled: boolean) {
      const limb = this.doku.sampler.symptoms.trauma.limbs[key]
      if (limb.isInjured === enabled) return
      limb.isInjured = enabled
      limb.injuries = []
      limb.dms.state = enabled ? 'iO' : ''
      limb.dms.deficit = ''
      this.doku.stu.regions.limbs = 'examined'
      const source = TEXT_AREA_BLOCK_SOURCES.find(source => source.id === injurySourceIds[key])!
      this.doku.textAreaBlocks[source.id] = createTextAreaBlockSourceState(source)
    },
    saveLimbInjury(key: LimbKey, injury: LimbInjury) {
      const limb = this.doku.sampler.symptoms.trauma.limbs[key]
      if (!limb.isInjured) return
      const entry = toPersistable(injury)
      const index = limb.injuries.findIndex(value => value.id === entry.id)
      if (index < 0) limb.injuries.push(entry)
      else limb.injuries.splice(index, 1, entry)
      this.doku.stu.regions.limbs = 'examined'
    },
    removeLimbInjury(key: LimbKey, id: string) {
      const limb = this.doku.sampler.symptoms.trauma.limbs[key]
      limb.injuries = limb.injuries.filter(injury => injury.id !== id)
    },

    setTextAreaBlockActive(id: string, active: boolean) {
      const source = TEXT_AREA_BLOCK_SOURCES.find(source => source.outputs.some(output => output.id === id))
      if (source?.isAvailable(this.doku)) this.doku.textAreaBlocks[source.id].active[id] = active
    },
    setIntoxicationAssessed(value: boolean) {
      this.doku.xabcDe.intoxication.assessed = value
      if (!value) {
        this.doku.xabcDe.intoxication.value = ''
        this.doku.textAreaBlocks.intoxikation = createIntoxicationBlockState()
      }
    },
    setIntoxicationSubstance(key: IntoxicationSubstance, enabled: boolean) {
      const details = this.doku.textAreaBlocks.intoxikation.details
      details.substances[key] = { ...createIntoxicationSubstanceDetails(), enabled }
      if (key === 'other' && !enabled) details.otherName = ''
    },
    setIntoxicationBasis(key: IntoxicationSubstance, value: string | number) {
      const option = intoxicationBasisOptions.find(option => option.value === value)
      if (!option) return
      const substance = this.doku.textAreaBlocks.intoxikation.details.substances[key]
      substance.basis = option.value
      if (option.value !== 'suspected') substance.reasons = []
      if (option.value !== 'confirmed') substance.amount = ''
      if (key !== 'alcohol' || option.value !== 'positive') substance.testResult = ''
    },
    setHeadache(value: boolean, assess = true) {
      if (assess) this.doku.xabcDe.assessment.headache = 'active'
      this.doku.xabcDe.headache = value
      this.doku.sampler.symptoms.trauma.head.documentNegatives.headache = false
      if (!value) this.doku.textAreaBlocks.kopfschmerz = createKopfschmerzBlockState()
    },
    setHeadacheAssessed(value: boolean) {
      this.doku.xabcDe.assessment.headache = value ? 'active' : 'inactive'
      if (!value) this.setHeadache(false, false)
    },
    setDizziness(value: Protocol['xabcDe']['dizziness'], assess = true) {
      if (assess) this.doku.xabcDe.assessment.dizziness = 'active'
      this.doku.xabcDe.dizziness = value
      if (value !== 'gerichteter') this.doku.textAreaBlocks.schwindel = createSchwindelBlockState()
    },
    setVisionSymptoms(value: boolean) {
      this.doku.xabcDe.vision.assessed = true
      this.doku.xabcDe.vision.value = value
      if (!value) this.doku.textAreaBlocks.sehen = createSehenBlockState()
    },
    setPregnancyAssessed(value: boolean) {
      if (this.doku.xabcdE.pregnancy.assessed !== value || !value) {
        this.doku.xabcdE.pregnancy.value = true
        this.doku.textAreaBlocks.schwangerschaft = createSchwangerschaftBlockState()
      }
      this.doku.xabcdE.pregnancy.assessed = value
    },
    setPregnancy(value: boolean) {
      this.doku.xabcdE.pregnancy.value = value
      if (!this.doku.xabcdE.pregnancy.isAssessed || !value) {
        this.doku.textAreaBlocks.schwangerschaft = createSchwangerschaftBlockState()
      }
    },
    setExcretionsAssessed(value: boolean) {
      this.doku.xabcdE.excretions.assessed = value
      if (!value) {
        this.doku.textAreaBlocks.excretions_bowel = createExcretionsBowelsBlockState()
        this.doku.textAreaBlocks.excretions_urinary = createExcretionsUrinaryBlockState()
      }
    },
    setBowelAbnormalities(value: boolean) {
      this.doku.xabcdE.excretions.value.bowelAbnormalities = value
      if (!this.doku.xabcdE.excretions.isAssessed || !value) {
        this.doku.textAreaBlocks.excretions_bowel = createExcretionsBowelsBlockState()
      }
    },
    setUrinaryAbnormalities(value: boolean) {
      this.doku.xabcdE.excretions.value.urinaryAbnormalities = value
      if (!this.doku.xabcdE.excretions.isAssessed || !value) {
        this.doku.textAreaBlocks.excretions_urinary = createExcretionsUrinaryBlockState()
      }
    },
    setCatheterType(value: ExposureExcretions['catheterType']) {
      this.doku.xabcdE.excretions.value.catheterType = value
      if (!value) this.doku.textAreaBlocks.excretions_urinary.details.catheterIssues = ''
    },
    resetExcretions() {
      this.doku.xabcdE.excretions.value = new ExposureExcretions()
      this.doku.textAreaBlocks.excretions_bowel = createExcretionsBowelsBlockState()
      this.doku.textAreaBlocks.excretions_urinary = createExcretionsUrinaryBlockState()
    },
    setAbdominalPainEnabled(enabled: boolean) {
      if (!enabled) this.resetAbdominal()
      this.setAbdominalAssessed(true)
      this.setAbdominalPain(enabled ? '' : 'keine')
    },
    setSpineCriterion(criterion: SpineCriterion, enabled: boolean) {
      const spine = this.doku.sampler.symptoms.trauma.spine
      spine[criterion] = enabled
      if (enabled) {
        for (const lower of spineCriterionPriority.slice(spineCriterionPriority.indexOf(criterion) + 1)) {
          spine[lower] = false
        }
      }
    },
    setStuSpineTenderness(region: 'neck' | 'back', enabled: boolean) {
      const finding = this.doku.stu[region].tenderness
      finding.assessed = true
      finding.value = enabled
      this.doku.stu.regions[region] = 'examined'
      if (enabled) this.setSpineCriterion('needPainTreatment', true)
    },
    setStuAbdominalPainEnabled(enabled: boolean) {
      this.doku.xabcdE.abdominal.assessed = true
      this.setAbdominalPain(enabled ? '' : 'keine')
    },
    setAbdominalPain(value: ExposureAbdominal['pain'], assess = true) {
      if (assess) this.doku.xabcdE.abdominal.value.assessment.pain = 'active'
      this.doku.xabcdE.abdominal.value.pain = value
      if (!this.doku.xabcdE.abdominal.isAssessed || value === 'keine') {
        this.doku.textAreaBlocks.bauchschmerz = createBauchschmerzBlockState()
      }
    },
    setAbdominalAssessed(value: boolean) {
      this.doku.xabcdE.abdominal.assessed = value
      if (!value) this.resetAbdominal()
      if (!this.doku.xabcdE.abdominal.isAssessed || this.doku.xabcdE.abdominal.value.pain === 'keine') {
        this.doku.textAreaBlocks.bauchschmerz = createBauchschmerzBlockState()
      }
    },
    resetAbdominal() {
      this.doku.xabcdE.abdominal.value = new ExposureAbdominal()
      this.doku.textAreaBlocks.bauchschmerz = createBauchschmerzBlockState()
    },
    setNoTransportType(mode: TreatmentRedflags['noTransportType']) {
      const current = this.doku.redflags
      const previousMode = current.noTransportType || current.lastNoTransportType
      if (mode && previousMode && mode !== previousMode) {
        this.doku.redflags = Object.assign(new TreatmentRedflags(), {
          consent: current.consent,
          noTransportType: mode,
          lastNoTransportType: mode,
        })
      } else {
        current.noTransportType = mode
        current.lastNoTransportType = mode || previousMode
      }
    },
    setFlavor(key: keyof ProtocolFlavors, enabled: boolean) {
      if (key === 'trauma' && this.doku.flavors.trauma === enabled) return
      if (key === 'reanimation') {
        setReanimation(this.doku, enabled)
      } else {
        this.doku.flavors[key] = enabled
      }

      if (key === 'trauma' && enabled) initializeStu(this.doku)

      if (key === 'trauma' && !enabled) {
        deactivateStu(this.doku)
        const details = this.doku.textAreaBlocks.kopfschmerz.details
        details.location = details.location.filter(location => location !== WOUND_LOCATION)
        clearUnavailableKopfschmerzQuality(details, false)
      }

      if (enabled && (key === 'no_emergency_call' || key === 'verlegung' || key === 'einweisung')) {
        this.doku.flavors.no_emergency_call = key === 'no_emergency_call'
        this.doku.flavors.verlegung = key === 'verlegung'
        this.doku.flavors.einweisung = key === 'einweisung'
      }

      for (const source of TEXT_AREA_BLOCK_SOURCES) {
        if (!source.isAvailable(this.doku)) this.doku.textAreaBlocks[source.id] = createTextAreaBlockSourceState(source)
      }

      if (!enabled) {
        return
      }

      if (key !== 'no_emergency_call') {
        return
      }

      discardReanimationSnapshot(this.doku)
      this.doku.flavors.trauma = false
      this.doku.flavors.non_verbal = false
      this.doku.flavors.reanimation = false

      const emptyProtocol = resetProtocol()
      this.doku.Xabcde = emptyProtocol.Xabcde
      this.doku.xAbcde = emptyProtocol.xAbcde
      this.doku.xaBcde = emptyProtocol.xaBcde
      this.doku.xabCde = emptyProtocol.xabCde
      this.doku.xabcDe = emptyProtocol.xabcDe
      this.doku.textAreaBlocks.kopfschmerz = emptyProtocol.textAreaBlocks.kopfschmerz
      this.doku.textAreaBlocks.intoxikation = emptyProtocol.textAreaBlocks.intoxikation
      this.doku.xabcdE = emptyProtocol.xabcdE
      this.doku.stu = emptyProtocol.stu
      this.doku.textAreaBlocks.schwangerschaft = emptyProtocol.textAreaBlocks.schwangerschaft
      this.doku.textAreaBlocks.excretions_bowel = emptyProtocol.textAreaBlocks.excretions_bowel
      this.doku.textAreaBlocks.excretions_urinary = emptyProtocol.textAreaBlocks.excretions_urinary
      this.doku.sampler.symptoms = emptyProtocol.sampler.symptoms
      this.doku.saamed = emptyProtocol.saamed
      this.doku.saatreats = emptyProtocol.saatreats
      this.doku.redflags = emptyProtocol.redflags
    },
    async downloadProtocolAuditJsonl(): Promise<ProtocolAuditExportOutcome> {
      if (this.isProtocolAuditExporting) return 'busy'
      this.isProtocolAuditExporting = true
      try {
        const entries = await serializeStorage(this, async () => {
          const stored = await loadProtocolAuditEntries()
          const ids = new Set<string>()
          let changed = false
          const batch = stored.map(entry => {
            let id = entry.id
            if (typeof id !== 'string' || !id.trim() || ids.has(id)) {
              id = crypto.randomUUID()
              changed = true
            }
            ids.add(id)
            return { ...entry, id }
          })
          // Persist legacy IDs before exporting so cleanup can identify this exact batch.
          if (changed) await saveProtocolAuditEntries(batch)
          return toPersistable(batch)
        })
        if (!entries.length) return 'empty'

        const content = `${entries.map(entry => JSON.stringify(entry)).join('\n')}\n`
        const fileName = `dokudongle-audit-${new Date().toISOString().replace(/[:.]/g, '-')}.jsonl`

        // Do not hold the storage queue while the native save dialog is open.
        if (Capacitor.getPlatform() === 'android') {
          const result = await AuditExport.save({ content, fileName })
          if (result.saved !== true) return 'cancelled'
        } else {
          const blob = new Blob([content], { type: 'application/x-ndjson;charset=utf-8' })
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          try {
            link.href = url
            link.download = fileName
            document.body.appendChild(link)
            link.click()
          } finally {
            link.remove()
            // Give the browser time to consume the URL after starting the download.
            setTimeout(() => URL.revokeObjectURL(url), 1000)
          }
        }

        try {
          const exportedIds = new Set(entries.map(entry => entry.id))
          await serializeStorage(this, async () => {
            const current = await loadProtocolAuditEntries()
            await saveProtocolAuditEntries(current.filter(entry => !entry.id || !exportedIds.has(entry.id)))
          })
        } catch {
          return 'cleanup-failed'
        }
        return 'downloaded'
      } finally {
        this.isProtocolAuditExporting = false
      }
    },
    async markProtocolOpened(referenceTime: number = Date.now()) {
      const protocol = this.doku
      await serializeStorage(this, async () => {
        if (this.doku !== protocol) return
        const lastProtocolOpenedAt = new Date(referenceTime).toISOString()
        await saveDokuState(persistedProtocolState({ ...this.$state, preview: this.previewDocument, lastProtocolOpenedAt }))
        this.lastProtocolOpenedAt = lastProtocolOpenedAt
      })
    },
    async markProtocolSent(referenceTime: number = Date.now(), protocol?: UnwrapRef<Protocol>) {
      const sentProtocol = protocol ?? this.doku
      await serializeStorage(this, async () => {
        if (this.doku !== sentProtocol) return
        const lastProtocolSentAt = new Date(referenceTime).toISOString()
        const protocolHistory = updateHistoryEntry(this.doku, this.protocolHistory, this.activeHistoryEntryId, this.previewDocument)
        await saveDokuState(persistedProtocolState({ ...this.$state, preview: this.previewDocument, lastProtocolSentAt, protocolHistory }))
        if (protocolHistory !== this.protocolHistory) this.protocolHistory = protocolHistory
        this.lastProtocolSentAt = lastProtocolSentAt
      })
    },
    wasCurrentProtocolSent(): boolean {
      if (!this.lastProtocolSentAt) return false

      const lastResetAtMs = Date.parse(this.lastProtocolResetAt)
      const lastSentAtMs = Date.parse(this.lastProtocolSentAt)
      return !Number.isNaN(lastResetAtMs)
        && !Number.isNaN(lastSentAtMs)
        && lastSentAtMs >= lastResetAtMs
    },
    async autoResetProtocol() {
      await this.newProtocol()
    },
    async hydrateFromStorage() {
      await serializeStorage(this, async () => {
        const persistedState = await loadDokuState()
        const compatible = persistedState?.schemaVersion === DOKU_SCHEMA_VERSION
        const doku = compatible ? hydrateProtocol(persistedState.doku) : null
        let protocolHistory = compatible ? hydrateHistory(persistedState.protocolHistory) : []
        const temporary = await loadTemporaryProtocolState()
        if (temporary?.schemaVersion === DOKU_SCHEMA_VERSION) {
          const legacy = hydrateProtocol(temporary.doku)
          // Eine deterministische Identität sichert die Migration bei unterbrochener Bereinigung ab.
          const id = `legacy-temporary:${temporary.savedAt}`
          if (legacy && containsProtocolData(legacy) && !protocolHistory.some(entry => entry.id === id)) {
            protocolHistory = hydrateHistory([
              ...protocolHistory,
              { id, archivedAt: temporary.savedAt, doku: legacy },
            ])
          }
        }
        const next = {
          doku: doku ?? resetProtocol(),
          preview: doku ? hydratePreview(persistedState?.preview) : null,
          outputProgress: doku ? hydrateOutputProgress(persistedState?.outputProgress) : null,
          protocolHistory,
          activeHistoryEntryId: doku && typeof persistedState?.activeHistoryEntryId === 'string'
            && protocolHistory.some(entry => entry.id === persistedState.activeHistoryEntryId)
            ? persistedState.activeHistoryEntryId : null,
          lastProtocolResetAt: doku
            ? persistedState!.lastProtocolResetAt ?? persistedState!.updatedAt ?? new Date().toISOString()
            : new Date().toISOString(),
          lastProtocolSentAt: doku ? persistedState!.lastProtocolSentAt ?? null : null,
          lastProtocolOpenedAt: (doku ? [persistedState!.lastProtocolOpenedAt,
            persistedState!.lastProtocolResetAt, persistedState!.updatedAt] : [])
            .find(value => typeof value === 'string' && Number.isFinite(Date.parse(value)))
            ?? new Date().toISOString(),
        }
        if (!next.lastProtocolSentAt || Number.isNaN(Date.parse(next.lastProtocolResetAt))
          || !(Date.parse(next.lastProtocolSentAt) >= Date.parse(next.lastProtocolResetAt))) {
          next.lastProtocolSentAt = null
        }
        clearProtocolEditingState(next.doku)
        next.protocolHistory = updateHistoryEntry(next.doku, next.protocolHistory, next.activeHistoryEntryId, next.preview)
        await saveDokuState(persistedProtocolState(next))
        resetQuickies()
        discardReanimationSnapshot(this.doku)
        this.$patch(state => Object.assign(state, next))
        this.observeOutputProgress()
        this.invalidateOutputProgress()
        if (temporary) await removeTemporaryProtocolState()
      })
    },
    getAutoProtocolResetAction(referenceTime: number = Date.now()): AutoProtocolResetAction {
      if (this.wasCurrentProtocolSent()) return 'reset'
      const lastOpenedAtMs = Date.parse(this.lastProtocolOpenedAt)
      if (Number.isNaN(lastOpenedAtMs)) {
        return 'reset'
      }

      const protocolAgeMs = referenceTime - lastOpenedAtMs
      if (protocolAgeMs >= AUTO_RESET_THRESHOLD_MS) {
        return 'reset'
      }
      return 'none'
    },
    async persistToStorage() {
      await serializeStorage(this, async () => {
        const protocolHistory = updateHistoryEntry(this.doku, this.protocolHistory, this.activeHistoryEntryId, this.previewDocument)
        await saveDokuState(persistedProtocolState({ ...this.$state, preview: this.previewDocument, protocolHistory }))
        if (protocolHistory !== this.protocolHistory) this.protocolHistory = protocolHistory
      })
    },
    async sendProtocol(text?: string, options: { markComplete?: boolean; groupId?: string; revision?: string } = {}) {
      const protocolText = text ?? this.reconcilePreview().text
      if (!protocolText.trim()) return false
      const staleGroup = () => options.groupId && (!this.separatedOutputEnabled || options.revision !== this.outputRevision
        || this.outputGroups.find(group => group.id === options.groupId)?.text !== protocolText)
      if (staleGroup()) return false
      if (this.connection.isSavingSettings || this.connection.isConnecting || this.connection.isTransmitting || this.connection.isUpdatingFirmware) return false
      this.connection.isTransmitting = true
      this.connection.transmissionPaused = false
      this.connection.transmissionWaitingForDongle = false
      this.connection.transmissionBlockPending = false
      this.connection.transmissionCurrent = 0

      const protocol = this.doku
      const deviceId = this.connection.device?.id
      const wasConnected = this.connection.isConnected
      const controller = new AbortController()
      this.connection.transmissionAbortController = controller

      try {
        await this.checkConnection()
        if (!deviceId || !wasConnected || controller.signal.aborted || staleGroup()) return false
        const events = textToHidEvents(stripNotSupported(protocolText))
        this.connection.transmissionLength = events.length
        await transmitDongleEvents({
          connection: this.connection,
          deviceId,
          events,
          signal: controller.signal,
          openConnection: () => this.openDongleConnection(deviceId),
          refreshConnection: async () => {
            await this.refreshDongleConfig()
            await this.refreshDongleFirmware()
          },
          invalidateConnection: () => this.dongleDisconnected(deviceId, this.connection.session),
        })
        controller.signal.throwIfAborted()
        // Die Sperre beibehalten, bis der Abschluss für genau dieses Protokoll gespeichert ist.
        if (options.groupId && options.revision) {
          await this.markOutputGroupSent(options.groupId, options.revision, protocol)
        } else if (options.markComplete !== false) {
          await this.markProtocolSent(Date.now(), protocol)
        }
        return true
      } catch (error) {
        if (!controller.signal.aborted) console.warn('Protokoll konnte nicht gesendet werden.', error)
        return false
      } finally {
        this.connection.transmissionAbortController = null
        this.connection.transmissionCurrent = 0
        this.connection.transmissionLength = 0
        this.connection.transmissionPaused = false
        this.connection.transmissionWaitingForDongle = false
        this.connection.transmissionBlockPending = false
        this.connection.isTransmitting = false
      }
    },
    pauseSend() {
      if (this.connection.isTransmitting) this.connection.transmissionPaused = true
    },
    resumeSend() {
      if (this.connection.isTransmitting && this.isDongleConnected && !this.connection.transmissionWaitingForDongle) {
        this.connection.transmissionPaused = false
      }
    },
    async cancelSend() {
      this.connection.transmissionAbortController?.abort()
    }

  },
  getters: {
    separatedOutputEnabled(): boolean {
      return useOutputSettingsStore().config.enabled
    },
    outputGroups(): OutputGroupText[] {
      return assembleOutputGroups(useOutputSettingsStore().config.groups, this.generatedOutput, this.effectiveProtocolText)
    },
    outputRevision(): string {
      return JSON.stringify([this.lastProtocolResetAt, this.generatedOutput, this.effectiveProtocolText, useOutputSettingsStore().config])
    },
    sentOutputGroupIds(): string[] {
      return this.outputProgress?.revision === this.outputRevision ? this.outputProgress.sentGroupIds : []
    },
    hasProtocolData: (state): boolean => containsProtocolData(state.doku) || hasPreviewEdits(state.preview),
    previewDocument(): PreviewDocument {
      return reconcilePreview(this.preview, this.generatedProtocol)
    },
    effectiveProtocolText(): string {
      return this.previewDocument.text
    },

    // Anwendungsstatus
    isDongleConnecting: (state) => state.connection.isConnecting,
    isDongleConnected: (state) => state.connection.isConnected && !state.connection.isConnecting,
    isDongleTransmitting: (state) => state.connection.isTransmitting,
    transmissionProgress: (state) => (state.connection.isTransmitting && state.connection.transmissionLength>0) ? (state.connection.transmissionCurrent / state.connection.transmissionLength) : 0,
    connectedDongleName: (state) => state.connection.isConnected ? (state.connection.config ? DONGLE_NAME_PREFIX + state.connection.config.name : state.connection.device?.name ?? 'Unbekanntes Dongle') : '',

    // Kontext
    context(state): ProtocolContext {

      const isNoEmergencyCall: boolean = state.doku.flavors.no_emergency_call
      const isVerlegung: boolean = state.doku.flavors.verlegung
      const isEinweisung: boolean = state.doku.flavors.einweisung
      const isTransport: boolean = state.doku.course == ProtocolCourse.TRANSPORT
      const requireSceneDetails: boolean = isTransport && !isVerlegung && !isEinweisung
      const requireFlavors: boolean = state.doku.course == ProtocolCourse.TRANSPORT
      const requireABCDE: boolean = isTransport && !isNoEmergencyCall && !isVerlegung
      const requireSampler: boolean = isTransport && !isVerlegung
      const requireSampleSymptoms: boolean = requireSampler && !isNoEmergencyCall
      const allowInterventions: boolean = !isNoEmergencyCall
      const requireRedflags: boolean = !isNoEmergencyCall && isTransport && !isVerlegung
      const requireTasks: boolean = !(isEinweisung || isVerlegung)
      const isPediatric: boolean = state.doku.ident.age?.totalYears <= 4

      const nothingToTreat: boolean = (
        !this.freeformText['Xabcde.description'].trim()
        && !state.doku.xAbcde.needTreatment
        && !state.doku.xaBcde.needTreatment
        && !state.doku.xabCde.needTreatment
        && !state.doku.xabcDe.needTreatment
        && !this.intoxicationSummary
        && !state.doku.xabcdE.needTreatment
        && !(requireABCDE && state.doku.flavors.trauma
          && (evaluateStu(state.doku).hasPositiveFindings || hasInjuryEntries(state.doku)))
      )

      const gcs: number = state.doku.xabcDe.gcsScore
      const isBaseline: boolean = state.doku.xabcDe.baseline

      const isTrauma: boolean = requireABCDE && state.doku.flavors.trauma

      const isCritical: boolean =
        !state.doku.xAbcde.isBreathing
        || (state.doku.xaBcde.isExamined('breathlessness') && state.doku.xaBcde.breathlessness == 'schwere')
        || state.doku.xaBcde.mechanics.pattern == 'Biotsche Atmung'
        || ((!isTrauma || state.doku.stu.regions.neck === 'examined') && state.doku.xAbcde.trachealDeviation.matches(true))
        || state.doku.xabCde.pulse.peripheralStrength == 'nicht'
        || state.doku.xabCde.pulse.centralStrength != 'gut'
        || (isTrauma && gcs <= 12 && !isBaseline)
        || (state.doku.xabcDe.avpu == 'bewusstlos' && !isBaseline)
        || state.doku.sampler.symptoms.trauma.head.Anisocoria != ''
        || state.doku.sampler.symptoms.trauma.spine.hasObviousSevereInjury
        || (isTrauma && state.doku.stu.regions.thorax === 'examined' && state.doku.sampler.symptoms.trauma.thorax.hasUnstableChestWall)
        || state.doku.sampler.symptoms.trauma.pelvis.hasHemodynamicInstability

      const verbosity: ProtocolVerbosity = isCritical
        ? ProtocolVerbosity.HIGH
        : nothingToTreat
          ? ProtocolVerbosity.LOW
          : ProtocolVerbosity.NORMAL

      const isNonVerbal = isNonVerbalProtocol(state.doku)

      const isLowVigilant: boolean =
        (state.doku.xabcDe.gcsScore<14 || state.doku.xabcDe.avpu != 'wach') &&
        (!state.doku.xabcDe.baseline && !(state.doku.xabcDe.psych.isAssessed && state.doku.xabcDe.psych.value.dementia))

      const isChildbearingAge: boolean =
        (state.doku.ident.age?.totalYears >= 10) &&
        (state.doku.ident.age?.totalYears <= 52)

      return {

        verbosity,
        isLow: verbosity == ProtocolVerbosity.LOW,
        isNormal: verbosity == ProtocolVerbosity.NORMAL,
        isHigh: verbosity == ProtocolVerbosity.HIGH,

        requireSceneDetails,
        requireFlavors,
        requireABCDE,
        requireSampler,
        requireSampleSymptoms,
        allowInterventions,
        requireRedflags,
        requireTasks,

        isVerlegung,
        isEinweisung,

        isBreathing: state.doku.xAbcde.isBreathing,
        hasPulse: state.doku.xabCde.pulse.centralStrength != 'nicht',
        isNonVerbal,
        isLowVigilant,
        isCritical,
        gcs,
        isBaseline,

        hasNausea: state.doku.xabcdE.isExamined('nausea') && state.doku.xabcdE.nausea,
        hasEmesis: state.doku.xabcdE.emesis.needTreatment,
        hasHeadache: state.doku.xabcDe.isExamined('headache') && state.doku.xabcDe.headache,
        hasDizziness: state.doku.xabcDe.isExamined('dizziness') && state.doku.xabcDe.dizziness != 'kein',
        hasSensomotoricDeficit: state.doku.xabcDe.paresis.active,
        hasHeartIssue: state.doku.xabCde.isExamined('chest') && (state.doku.xabCde.chest.pain != 'keine' || state.doku.xabCde.chest.tightness),
        hasAbdominalIssue: state.doku.xabcdE.abdominal.isAssessed && state.doku.xabcdE.abdominal.value.isExamined('pain') && state.doku.xabcdE.abdominal.value.pain != 'keine',

        isTrauma,
        isPediatric,
        isGeriatric: state.doku.ident.age?.totalYears >= 65,
        isChildbearingAge,

      } as ProtocolContext
    },

    // Protokoll
    intoxicationSummary(state): string {
      return state.doku.xabcDe.intoxication.assessed
        ? renderIntoxicationSummary(state.doku.textAreaBlocks.intoxikation.details) : ''
    },
    textAreaBlocks(state) {
      return resolveTextAreaBlocks(state.doku)
    },
    freeformText(state): Record<string, string> {
      return composedFreeformText(state.doku)
    },
    generatedProtocol(): string {
      return this.generatedOutput.text
    },
    stuResult(state) {
      return evaluateStu(state.doku)
    },
    generatedOutput(state): GeneratedOutput {
      const fragments: { block: OutputBlockId; text: string }[] = []
      const add = (block: OutputBlockId, text: string) => { fragments.push({ block, text }) }

      // Besonderer Einsatzverlauf: NEF
      if (state.doku.course == ProtocolCourse.NEF_VOR_ORT) {
        return outputFromFragments([{ block: 'situation', text: multiline([
          'Notarzt bereits vor Ort.',
          'Keine eigenverantwortlichen Maßnahmen durchgeführt.',
          'Einsatzdokumentation im Notarztprotokoll.'
        ]) }])
      }

      // Situation
      const setting = textIf(state.doku.setting.generateText(), this.context.requireSceneDetails).trim()
      add('setting', setting ? `${setting}\n` : '')
      add('situation', breakDoku(placeholder(this.freeformText.situation, 'Situation'), true))


      if (this.context.requireABCDE)
      {

        const stu = this.context.isTrauma ? this.stuResult : null
        const beforeStu = [
          state.doku.Xabcde.generateText(this.freeformText['Xabcde.description']),
          state.doku.xAbcde.generateText(),
          state.doku.xaBcde.generateText(),
          state.doku.xabCde.generateText(),
        ]
        const afterStu = [
          state.doku.xabcDe.generateText(this.intoxicationSummary),
          state.doku.xabcdE.generateText(),
        ]
        if (stu?.hasPositiveFindings) {
          add('abcde', breakDoku(beforeStu, true))
          add('abcde', breakDoku(`STU:\n${stu.text}`, true))
          add('abcde', breakDoku(afterStu, true))
        } else add('abcde', breakDoku([...beforeStu, ...afterStu], true))

      }

      if (this.context.requireSampler)
      {

        // SAMPLE
        if (this.context.isTrauma) {
          add('sampler', breakDoku([
            state.doku.sampler.symptoms.trauma.head.generateText(),
            injurySymptomsText(state.doku),
            state.doku.sampler.symptoms.trauma.spine.generateText(),
          ], true))
        }
        add('sampler', textIf(breakDoku([
          textIf(prefix('Neuro:', state.doku.xabcDe.neuro.value.symptomsText), state.doku.xabcDe.neuro.isAssessed),
          this.freeformText['sampler.symptoms.additionalSymptoms'],
        ], true), this.context.requireSampleSymptoms))
        add('sampler', breakDoku([
          state.doku.sampler.allergies.generateText(),
          state.doku.sampler.medication.generateText(),
        ], true))
        add('sampler', breakDoku(this.freeformText['sampler.pler.PLER'], true))
        add('contacts', breakDoku(state.doku.sampler.contacts.generateText(), true))
        add('representation', breakDoku(state.doku.sampler.representation.generateText(), true))

      }

      // BEHANDLUNG
      add('measures', textIf(
        breakDoku(
          [
            state.doku.saatreats.getBlock(),
            state.doku.saamed.getBlock()
          ], true
        ), this.context.allowInterventions
      ))
      add('course', breakDoku(
        this.context.requireTasks
        ? placeholder(this.freeformText.treatment, 'Verlauf')
        : this.freeformText.treatment.trim(), true))
      add('measures', textIf(breakDoku(state.doku.redflags.getConsentBlock(), true), this.context.requireRedflags))
      add('explanation', textIf(breakDoku(state.doku.redflags.getRedflagBlock(state.doku.sampler.representation.explanationContext), true), this.context.requireRedflags))

      return outputFromFragments(fragments)

    },

  },
})
