<template>
  <IonCard v-if="store.context.isTrauma" data-testid="sample-head-card">
    <IonCardHeader><IonCardTitle>Kopf</IonCardTitle></IonCardHeader>
    <IonCardContent>
      <IonList lines="inset">
        <DodoInputToggleOptional v-if="!implicitHeadInjury" id="symptom-head-injury" label="Hinweis auf Kopftrauma?" lines="full" v-model="injuryPlausible" />
        <template v-if="history.isInjuryPlausible">
          <IonItemDivider><IonLabel>SHT</IonLabel></IonItemDivider>
          <DodoInputToggleOptional id="symptom-headache" label="Kopfschmerzen?" lines="full" v-model="headache">
            <template #label-end><DodoBlockSourceShortcut source="kopfschmerz" /></template>
          </DodoInputToggleOptional>
          <DodoInputToggle v-if="headache && !wholeHead" id="symptom-wound-pain" lines="full" v-model="woundAreaPain">Schmerzen nur im Wundbereich</DodoInputToggle>
          <DodoInputToggle id="symptom-initially-unconscious" lines="full" v-model="initiallyUnconscious">Initial bewusstlos?</DodoInputToggle>
          <DodoInputSelect v-if="!history.isAmnesiaUnassessable" v-model="history.Amnesia" label="Amnesie" :lines="store.context.isNonVerbal ? 'full' : 'none'"
            :options="[{ value: '', label: 'Keine/Unklar' }, { value: 'retrograd', label: 'Retrograd' },
              { value: 'anterograd', label: 'Anterograd' }, { value: 'beides', label: 'Beides' }]" />
          <DodoInputSelect v-if="store.context.isNonVerbal" v-model="history.Anisocoria" label="Anisokorie" lines="full"
            :options="[{ value: '', label: 'Seitengleich' }, { value: 'li_gt_re', label: 'Li > Re' }, { value: 're_gt_li', label: 'Re > Li' }]" />

          <DodoStateItem :title="history.headState.title" :description="history.headState.description" />
        </template>
      </IonList>
    </IonCardContent>
  </IonCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDokuStore } from '@/store/doku'
import { WOUND_LOCATION } from '@/data/blocks/kopfschmerz'
import { hasImplicitHeadInjury } from '@/types/protocol/stu'

const store = useDokuStore()
const history = computed(() => store.doku.sampler.symptoms.trauma.head)
const implicitHeadInjury = computed(() => hasImplicitHeadInjury(store.doku))
const injuryPlausible = computed({
  get: () => history.value.isInjured,
  set: (value: boolean) => {
    history.value.isInjured = value
    history.value.documentNegatives.injuryPlausible = false
  },
})
const initiallyUnconscious = computed({
  get: () => history.value.wasInitiallyUnconscious,
  set: (value: boolean) => {
    history.value.wasInitiallyUnconscious = value
    history.value.documentNegatives.initiallyUnconscious = !value
  },
})
const headache = computed({
  get: () => store.context.hasHeadache,
  set: (value: boolean) => {
    store.setHeadache(value)
    history.value.documentNegatives.headache = false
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
