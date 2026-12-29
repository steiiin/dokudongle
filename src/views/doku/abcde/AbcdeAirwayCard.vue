<template>
  <DodoExaminationCard title="A - Airway">

    <DodoInputToggle lines="full" v-model="store.doku.xAbcde.isBreathing">
      Atmung vorhanden?
    </DodoInputToggle>

    <DodoInputSelect label="Mundraum" v-model="store.doku.xAbcde.obstruction"
      lines="inset" empty-label="Frei"
      :options="[
        'Fremdkörper',
        'Schwellung',
        'Erbrochenes',
        'Blut',
      ]"
      allow-custom custom-label="Durch?" custom-placeholder="z.B. Blut"
      :ime-dictionary="{ autocorrect:['capitalize'] }">
    </DodoInputSelect>

    <DodoItemModal label="Schleimhaut" modal-label="Mundschleimhaut"
      :state="store.doku.xAbcde.mucosaText" lines="full">

      <IonItemDivider>
        <IonLabel>Feuchtigkeit</IonLabel>
      </IonItemDivider>
      <IonRadioGroup v-model="store.doku.xAbcde.mucosa.m">
        <IonItem lines="inset">
          <IonRadio value="feucht">Feucht</IonRadio>
        </IonItem>
        <IonItem>
          <IonRadio value="trocken">Trocken</IonRadio>
        </IonItem>
      </IonRadioGroup>
      <IonItemDivider>
        <IonLabel>Erythema / Farbe</IonLabel>
      </IonItemDivider>
      <IonRadioGroup v-model="store.doku.xAbcde.mucosa.e">
        <IonItem lines="inset">
          <IonRadio value="rosig">Rosig</IonRadio>
        </IonItem>
        <IonItem lines="inset">
          <IonRadio value="blass">Blass</IonRadio>
        </IonItem>
        <IonItem lines="inset">
          <IonRadio value="gerötet">Gerötet</IonRadio>
        </IonItem>
        <IonItem>
          <IonRadio value="bläulich">Bläulich / Zyanotisch</IonRadio>
        </IonItem>
      </IonRadioGroup>

    </DodoItemModal>

    <DodoInputToggle lines="full" v-model="store.doku.xAbcde.hasTongueBite">
      Zungenbiss?
    </DodoInputToggle>

    <DodoExaminationItem id="stridor" label="Stridor"
      v-model:assessed="store.doku.xAbcde.stridor.assessed"
      :available="store.doku.xAbcde.isBreathing"
      @select="store.doku.xAbcde.stridor.value = true"
      @remove="store.doku.xAbcde.stridor.value = false">
      <DodoInputToggle lines="none" v-model="store.doku.xAbcde.stridor.value">
        Stridor?
      </DodoInputToggle>
    </DodoExaminationItem>

    <DodoExaminationItem v-if="!store.context.isTrauma" id="trachealDeviation" label="Trachealverschiebung"
      v-model:assessed="store.doku.xAbcde.trachealDeviation.assessed"
      @update:assessed="store.doku.stu.automaticSharedAssessments.trachealDeviation = false"
      @select="store.doku.xAbcde.trachealDeviation.value = true"
      @remove="store.doku.xAbcde.trachealDeviation.value = false">
      <DodoInputToggle lines="none" v-model="store.doku.xAbcde.trachealDeviation.value"
        @update:model-value="store.doku.stu.automaticSharedAssessments.trachealDeviation = false">
        Trachealverschiebung?
      </DodoInputToggle>
    </DodoExaminationItem>

  </DodoExaminationCard>
</template>

<script setup lang="ts">

import { watch } from 'vue'
import { isRestoringReanimation } from '@/store/reanimation'

import { useDokuStore } from '@/store/doku'
const store = useDokuStore()

// ############################################################################

watch(() => store.doku.xAbcde.isBreathing, (v) => {
  if (isRestoringReanimation(store.doku)) return

  store.doku.xAbcde.stridor.assessed = false
  store.doku.xAbcde.stridor.value = false
  if (!store.context.isTrauma) {
    store.doku.xAbcde.trachealDeviation.assessed = false
    store.doku.xAbcde.trachealDeviation.value = false
  }
  store.doku.xAbcde.mucosa.e = v ? 'rosig' : 'bläulich'

  store.doku.xaBcde.breathlessness = 'keine'
  store.doku.xaBcde.mechanics.frequency = ''
  store.doku.xaBcde.mechanics.depth = ''
  store.doku.xaBcde.mechanics.pattern = ''

  store.doku.xaBcde.accessoryMuscles.assessed = false
  store.doku.xaBcde.accessoryMuscles.value = false
  store.doku.xaBcde.retractions.assessed = false
  store.doku.xaBcde.retractions.value = false
  store.doku.xaBcde.hasHypoxia = !v

  store.doku.xaBcde.auscultation.assessed = false
  store.doku.xaBcde.resetAuscultation()

  store.doku.xaBcde.paradoxical.assessed = false
  store.doku.xaBcde.paradoxical.value = false
  if (!store.context.isTrauma) {
    store.doku.xaBcde.jugularVenousDistension.assessed = false
    store.doku.xaBcde.jugularVenousDistension.value = false
    store.doku.xaBcde.emphysema.assessed = false
    store.doku.xaBcde.emphysema.value = false
  }

}, { flush: 'sync' })

</script>
<style scoped>

  ion-card {
    --card-bg: #377eb849;
  }

</style>
