<template>
  <IonCard class="sample-allergies">
    <IonCardHeader>
      <IonCardTitle>Allergien</IonCardTitle>
    </IonCardHeader>
    <IonCardContent>
      <IonList>

        <DodoInputSelect label="Allergien" :model-value="store.doku.sampler.allergies.level" lines="none"
          @update:model-value="setAllergyLevel" @ionDismiss="focusAllergiesDescription"
          :options="[
            { value: 'n/a', label: 'Keine Angabe'},
            { value: '', label: 'Keine' },
            { value: 'unknown', label: 'Unklar' },
            { value: 'minor', label: 'Nicht-Medikamentös' },
            { value: 'major', label: 'Klinisch-Relevant' },
          ]">
        </DodoInputSelect>

        <IonItem lines="none" v-if="needInput">
          <DodoInputText ref="inputAllergiesDescription"
            v-model="store.doku.sampler.allergies.description"
            label="↳ Welche:" :placeholder="placeholder"
            :suggestion-symbols="['+']"
            :ime-dictionary="{ /* IME aktivieren */ }">
          </DodoInputText>
        </IonItem>

      </IonList>
    </IonCardContent>
  </IonCard>
</template>

<script setup lang="ts">

import { computed, nextTick, ref, watch } from 'vue'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
import type { SelectValue } from '@/components/inputs/DodoInputSelect.vue'

import { useDokuStore } from '@/store/doku'
const store = useDokuStore()

// ############################################################################

const inputAllergiesDescription = ref<InstanceType<typeof DodoInputText> | null>(null)
let pendingDescriptionFocus = false
const setAllergyLevel = (value: SelectValue) => {
  const level = value as typeof store.doku.sampler.allergies.level
  pendingDescriptionFocus = level !== store.doku.sampler.allergies.level
    && (level === 'minor' || level === 'major')
  store.doku.sampler.allergies.level = level
}
const focusAllergiesDescription = async () => {
  if (!pendingDescriptionFocus) return
  pendingDescriptionFocus = false
  await nextTick()
  if (needInput.value) inputAllergiesDescription.value?.setFocus()
}

watch(() => store.doku.sampler.allergies.level, () => {
  store.doku.sampler.allergies.description = ''
})

const needInput = computed(() => store.doku.sampler.allergies.level == 'minor' || store.doku.sampler.allergies.level == 'major')
const placeholder = computed(() => {
  if (store.doku.sampler.allergies.level == 'minor') { return 'z.B. Heuschnupfen' }
  else { return 'z.B. Metamizol' }
})

</script>
<style scoped>

  ion-card {
    --card-bg: #865830;
  }

  ion-card-content ion-list {
    padding: 0;
  }

</style>
