<template>
  <IonCard class="card-sample">
    <IonCardHeader>
      <IonCardTitle>Medikamente</IonCardTitle>
    </IonCardHeader>
    <IonCardContent>
      <IonList>

        <IonItem lines="full" v-if="ctx.isTrauma && store.doku.sampler.medication.level !== 'n/a'">
          <IonSelect label="Tetanus" interface="popover" v-model="store.doku.sampler.medication.TetanusStatus">
            <IonSelectOption value="">Keine Wunden</IonSelectOption>
            <IonSelectOption value="unklar">Unklar</IonSelectOption>
            <IonSelectOption value="nein">Abgelaufen</IonSelectOption>
            <IonSelectOption value="ja">Auf Stand</IonSelectOption>
          </IonSelect>
        </IonItem>

        <IonItem :lines="sampleMedOnMajor ? 'full' : 'none'">
          <IonSelect label="Medikamente" interface="popover" v-model="store.doku.sampler.medication.level"
            @ionChange="pendingMinorFocus = $event.detail.value === 'minor'" @ionDismiss="focusMinorDescription">
            <IonSelectOption value="n/a">Keine Angabe</IonSelectOption>
            <IonSelectOption value="">Keine</IonSelectOption>
            <IonSelectOption value="unknown">Unklar</IonSelectOption>
            <IonSelectOption value="minor">Alltagsmedikation</IonSelectOption>
            <IonSelectOption value="major">Dauermedikation</IonSelectOption>
          </IonSelect>
        </IonItem>

        <IonItem lines="full" v-if="sampleMedOnMajor" class="med-flags">

          <DodoInputChip v-model="store.doku.sampler.medication.Flags.oak"
            placeholder="OAK" color="danger"
            :options="[
              { value: 'Apixaban', label: 'Eliquis/Apixaban' },
              { value: 'Rivaroxaban', label: 'Xarelto/Rivaroxaban' },
              { value: 'Dabigatran', label: 'Pradaxa/Dabigatran' },
              { value: 'Edoxaban', label: 'Lixiana/Edoxaban' },
              { value: 'VKA', label: 'Marcumar/Falithrom/Warfarin' },
            ]">
          </DodoInputChip>

          <DodoInputChip v-model="store.doku.sampler.medication.Flags.tah"
            placeholder="TAH" color="warning"
            :options="[
              { value: 'ASS', label: 'Aspirin/ASS' },
              { value: 'Clopidogrel', label: 'Plavix/Clopidogrel' },
              { value: 'Ticagrelor', label: 'Brilique/Ticagrelor' },
              { value: 'Prasugrel', label: 'Prasugrel' },
              { value: 'Dipyridamol', label: 'Asasantin/Dipyridamol' },
            ]">
          </DodoInputChip>

          <DodoToggleChip v-model="store.doku.sampler.medication.Flags.insulin"
            color="primary">
            Insulinpflichtig
          </DodoToggleChip>

          <!-- <DodoToggleChip
            v-for="flag in sampleMedFlags"
            :key="flag.name"
            :color="flag.color"
            :model-value="isActiveFlag(flag.name)"
            @update:modelValue="setMedFlag(flag.name, $event)"
          >
            {{ flag.name }}
          </DodoToggleChip> -->
        </IonItem>

        <DodoInputToggle v-if="sampleMedOnMajor" :lines="noneIf(store.doku.sampler.medication.isPlanAvailable)" v-model="store.doku.sampler.medication.isPlanAvailable">
          MedPlan vorhanden?
        </DodoInputToggle>
        <DodoMedInput v-if="sampleMedOnMajor && !store.doku.sampler.medication.isPlanAvailable" v-model="store.doku.sampler.medication.PlanMedication">
        </DodoMedInput>

        <IonItem lines="none" v-if="sampleMedOnMinor">
          <DodoInputText ref="inputMinormedDescription"
            v-model="store.doku.sampler.medication.MinormedDescription"
            label="Einnahme von:" placeholder="z.B. Pille"
            :ime-dictionary="{ autocorrect:['capitalize'] }">
          </DodoInputText>
        </IonItem>

      </IonList>
    </IonCardContent>
  </IonCard>
</template>

<script setup lang="ts">

import { computed, nextTick, ref, watch } from 'vue'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
import { noneIf } from '@/utils/filter'

import { useDokuStore } from '@/store/doku'
const store = useDokuStore()
const ctx = computed(() => store.context)

// ############################################################################

const inputMinormedDescription = ref<InstanceType<typeof DodoInputText> | null>(null)
let pendingMinorFocus = false
const focusMinorDescription = async () => {
  if (!pendingMinorFocus) return
  pendingMinorFocus = false
  await nextTick()
  if (sampleMedOnMinor.value) inputMinormedDescription.value?.setFocus()
}

watch([() => store.doku, () => store.doku.sampler.medication.level], ([protocol, newV], [previousProtocol, oldV]) => {
  // Ein neues oder geladenes Protokoll bringt seine eigenen Werte mit.
  if (protocol !== previousProtocol) return
  if (newV != oldV) {
    store.doku.sampler.medication.PlanMedication = []
    store.doku.sampler.medication.isPlanAvailable = true
    store.doku.sampler.medication.MinormedDescription = ''
  }
  if (newV == 'n/a') {
    store.doku.sampler.medication.TetanusStatus = ''
  }
})

const sampleMedOnMinor = computed(() => store.doku.sampler.medication.level == 'minor')
const sampleMedOnMajor = computed(() => store.doku.sampler.medication.level == 'major')

watch([() => store.doku, () => ctx.value.isTrauma], ([protocol], [previousProtocol]) => {
  if (protocol !== previousProtocol) return
  store.doku.sampler.medication.TetanusStatus = ''
})

</script>
<style scoped>

  ion-card {
    --card-bg: #707c28;
  }
  .med-flags::part(container) {
    flex-wrap: wrap;
  }

  ion-card-content ion-list {
    padding: 0;
  }

</style>
