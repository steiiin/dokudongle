<template>
  <IonCard data-testid="spellchecker-settings">
    <IonCardHeader><IonCardTitle>Eingabeunterstützung</IonCardTitle></IonCardHeader>
    <IonCardContent class="with-list">
      <IonList lines="full">
        <IonItem>
          <IonToggle class="ion-text-wrap" justify="space-between"
            :checked="proofreadingSettings.selectedMode === 'app'" :disabled="savingMode"
            @ionChange="changeProofreadingMode">
            Grammatik &amp; Rechtschreibprüfung
          </IonToggle>
        </IonItem>
        <IonItem v-if="modeError"><IonNote color="danger">{{ modeError }}</IonNote></IonItem>
        <IonItem button detail @click="openDictionary">
          <IonIcon slot="start" :icon="bookOutline" /><IonLabel>Eigenes Wörterbuch</IonLabel>
        </IonItem>
        <IonItem button detail @click="activeModal = 'shortcuts'">
          <IonIcon slot="start" :icon="swapHorizontalOutline" /><IonLabel>Shortcut-Ersetzungen</IonLabel>
        </IonItem>
        <IonItem button detail @click="activeModal = 'locations'">
          <IonIcon slot="start" :icon="locationOutline" /><IonLabel>Orts-Snippets</IonLabel>
        </IonItem>
        <IonItem button detail @click="activeModal = 'templates'" lines="none">
          <IonIcon slot="start" :icon="documentsOutline" /><IonLabel>Text-Vorlagen</IonLabel>
        </IonItem>
      </IonList>
    </IonCardContent>
  </IonCard>
  <DodoUserDictionaryModal :is-open="activeModal === 'dictionary'" :entries="entries" :busy="busy" :error="error"
    @close="activeModal = null" @add="addWord" @remove="removeWord" />
  <DodoTextAssistEntriesModal kind="shortcuts" :is-open="activeModal === 'shortcuts'" @close="activeModal = null" />
  <DodoTextAssistEntriesModal kind="locations" :is-open="activeModal === 'locations'" @close="activeModal = null" />
  <DodoTemplateSettingsModal :is-open="activeModal === 'templates'" @close="activeModal = null" />
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useProofreadingSettingsStore } from '@/store/proofreading-settings'
import { bookOutline, documentsOutline, locationOutline, swapHorizontalOutline } from 'ionicons/icons'
import DodoTemplateSettingsModal from '@/components/text-assist/DodoTemplateSettingsModal.vue'
import DodoUserDictionaryModal from '@/components/text-assist/DodoUserDictionaryModal.vue'
import DodoTextAssistEntriesModal from '@/components/text-assist/DodoTextAssistEntriesModal.vue'
import { textAssistService, type UserDictionaryEntry } from '@/services/text-assist'

const activeModal = ref<'dictionary' | 'shortcuts' | 'locations' | 'templates' | null>(null)
const proofreadingSettings = useProofreadingSettingsStore()
const savingMode = ref(false)
const modeError = ref('')
onMounted(() => { void proofreadingSettings.hydrate().catch(() => { modeError.value = 'Die Einstellung konnte nicht geladen werden.' }) })
const changeProofreadingMode = async (event: CustomEvent<{ checked: boolean }>) => {
  savingMode.value = true
  modeError.value = ''
  try { await proofreadingSettings.setMode(event.detail.checked ? 'app' : 'system') }
  catch { modeError.value = 'Die Einstellung konnte nicht gespeichert werden.' }
  finally {
    // Ionic updates checked immediately; restore the persisted choice on failure.
    if (event.target) (event.target as HTMLIonToggleElement).checked = proofreadingSettings.selectedMode === 'app'
    savingMode.value = false
  }
}
const entries = ref<UserDictionaryEntry[]>([])
const busy = ref(false)
const error = ref('')
const run = async (action: () => Promise<unknown>) => {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await action()
    entries.value = await textAssistService.getUserDictionaryEntries()
  }
  catch (cause) { error.value = cause instanceof Error ? cause.message : 'Das Wörterbuch konnte nicht gespeichert oder geladen werden.' }
  finally { busy.value = false }
}
const openDictionary = () => {
  activeModal.value = 'dictionary'
  void run(async () => undefined)
}
const addWord = (word: string) => run(() => textAssistService.addUserWord(word))
const removeWord = (word: string) => run(() => textAssistService.removeUserWord(word))
</script>
