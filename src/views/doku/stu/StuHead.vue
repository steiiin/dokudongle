<template>
  <DodoInputToggleOptional v-if="!implicitHeadInjury" id="stu-head-injury" label="Hinweis auf Kopftrauma?" lines="full" v-model="injuryPlausible" />
  <div data-stu-field="ear">
    <DodoInputSelectLR label="Ohren" :left="head.ear.assessed ? head.ear.value.left : ''"
      :right="head.ear.assessed ? head.ear.value.right : ''" :options="dischargeOptions" lines="full"
      @update:left="setEar('left', $event)" @update:right="setEar('right', $event)" />
  </div>
  <div data-stu-field="nose">
    <DodoInputSelect label="Nase" :model-value="noseValue" :options="dischargeOptions" lines="full"
      :description="noseDescription" @update:model-value="setNose" />
  </div>
  <IonItem data-stu-field="periorbital" lines="full">
    <div class="stu-orbital">
      <IonLabel class="ion-text-wrap">Periorbitales Hämatom</IonLabel>
      <div>
        <DodoToggleChip :model-value="head.periorbital.assessed && head.periorbital.value.left" color="warning"
          @update:model-value="setOrbital('left', $event)">Links</DodoToggleChip>
        <DodoToggleChip :model-value="head.periorbital.assessed && head.periorbital.value.right" color="warning"
          @update:model-value="setOrbital('right', $event)">Rechts</DodoToggleChip>
      </div>
    </div>
  </IonItem>
  <DodoInputToggleOptional id="stu-skull" label="Schädeldeformität/Stufenbildung" lines="full" v-model="skullDeformity" />

  <template v-if="history.isInjuryPlausible">
    <IonItemDivider><IonLabel>SHT</IonLabel></IonItemDivider>
    <DodoInputToggleOptional id="stu-headache" label="Kopfschmerzen?" lines="full" v-model="headache">
      <template #label-end><DodoBlockSourceShortcut source="kopfschmerz" /></template>
    </DodoInputToggleOptional>
    <DodoInputToggle v-if="headache && !wholeHead" id="stu-wound-pain" lines="full" v-model="woundAreaPain">Schmerzen nur im Wundbereich</DodoInputToggle>
    <DodoInputToggle id="stu-initially-unconscious" data-stu-boolean="stu-initially-unconscious" lines="full" v-model="initiallyUnconscious">Initial bewusstlos?</DodoInputToggle>
    <DodoInputSelect v-if="!history.isAmnesiaUnassessable" v-model="history.Amnesia" label="Amnesie" :lines="store.context.isNonVerbal ? 'full' : 'none'"
      :options="[{ value: '', label: 'Keine/Unklar' }, { value: 'retrograd', label: 'Retrograd' },
        { value: 'anterograd', label: 'Anterograd' }, { value: 'beides', label: 'Beides' }]" />
    <DodoInputSelect v-if="store.context.isNonVerbal" v-model="history.Anisocoria" label="Anisokorie" lines="full"
      :options="[{ value: '', label: 'Seitengleich' }, { value: 'li_gt_re', label: 'Li > Re' }, { value: 're_gt_li', label: 'Re > Li' }]" />

  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDokuStore } from '@/store/doku'
import { WOUND_LOCATION } from '@/data/blocks/kopfschmerz'
import { hasImplicitHeadInjury, type Discharge } from '@/types/protocol/stu'
import type { SelectValue } from '@/components/inputs/DodoInputSelect.vue'

const store = useDokuStore()
const stu = computed(() => store.doku.stu)
const head = computed(() => stu.value.head)
const history = computed(() => store.doku.sampler.symptoms.trauma.head)
const implicitHeadInjury = computed(() => hasImplicitHeadInjury(store.doku))
const dischargeOptions = [
  { value: 'none', label: 'Frei' }, { value: 'bloody', label: 'Blut' }, { value: 'clear', label: 'Liquor' },
]
const noseValue = computed(() => head.value.nose.assessed && head.value.nose.value.left === head.value.nose.value.right ? head.value.nose.value.left : '')
const noseDescription = computed(() => {
  if (!head.value.nose.assessed) return 'Bisher nicht erhoben'
  if (head.value.nose.value.left === head.value.nose.value.right) return undefined
  const label = (value: Discharge) => dischargeOptions.find(option => option.value === value)!.label
  return `Bisher: links ${label(head.value.nose.value.left)}, rechts ${label(head.value.nose.value.right)}`
})
function examined() { stu.value.regions.head = 'examined' }
function isDischarge(value: SelectValue): value is Discharge { return ['none', 'bloody', 'clear'].includes(String(value)) }
function setEar(side: 'left' | 'right', value: SelectValue) {
  if (!isDischarge(value)) return
  head.value.ear.assessed = true
  head.value.ear.value[side] = value
  examined()
}
function setNose(value: SelectValue) {
  if (!isDischarge(value)) return
  head.value.nose.assessed = true
  head.value.nose.value = { left: value, right: value }
  examined()
}
function setOrbital(side: 'left' | 'right', value: boolean) {
  head.value.periorbital.assessed = true
  head.value.periorbital.value[side] = value
  examined()
}
const skullDeformity = computed({
  get: () => head.value.skullDeformity.matches(true),
  set: (value: boolean) => {
    head.value.skullDeformity.assessed = value
    head.value.skullDeformity.value = value
    examined()
  },
})
const injuryPlausible = computed({
  get: () => history.value.isInjured,
  set: (value: boolean) => {
    history.value.isInjured = value
    head.value.documentNegatives.injuryPlausible = false
    examined()
  },
})
const initiallyUnconscious = computed({
  get: () => history.value.wasInitiallyUnconscious,
  set: (value: boolean) => {
    history.value.wasInitiallyUnconscious = value
    head.value.documentNegatives.initiallyUnconscious = !value
    examined()
  },
})
const headache = computed({
  get: () => store.context.hasHeadache,
  set: (value: boolean) => {
    store.setHeadache(value)
    head.value.documentNegatives.headache = false
    examined()
  },
})
const headacheDetails = computed(() => store.doku.textAreaBlocks.kopfschmerz.details)
const wholeHead = computed(() => headacheDetails.value.location.includes('gesamter Kopf'))
const woundAreaPain = computed({
  get: () => headacheDetails.value.location.includes(WOUND_LOCATION),
  set: (value: boolean) => {
    headacheDetails.value.location = value
      ? [WOUND_LOCATION]
      : headacheDetails.value.location.filter(location => location !== WOUND_LOCATION)
  },
})
</script>

<style scoped>
.stu-orbital { display: flex; align-items: center; flex-wrap: wrap; gap: .25rem .75rem; width: 100%; padding: .25rem 0; }
.stu-orbital > ion-label { flex: 1 1 10rem; }
.stu-orbital > div { margin-inline-start: auto; }
</style>
