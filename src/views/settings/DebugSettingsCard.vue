<template>
  <IonCard data-testid="debug-settings">
    <IonCardHeader><IonCardTitle>Debug</IonCardTitle></IonCardHeader>
    <IonCardContent>
      <p>Beim Zurücksetzen erfasste Protokolle herunterladen. Exportierte Debug-Einträge werden anschließend entfernt.</p>
      <IonButton class="export-button" expand="block" :disabled="busy" @click="download">
        <IonSpinner v-if="busy" slot="start" name="crescent" aria-hidden="true" />
        {{ busy ? 'Export läuft …' : 'Protokolle als JSONL herunterladen' }}
      </IonButton>
      <p v-if="message" role="status">{{ message }}</p>
      <IonText v-if="error" color="danger"><p role="alert">{{ error }}</p></IonText>
    </IonCardContent>
  </IonCard>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDokuStore } from '@/store/doku'

const store = useDokuStore()
const pending = ref(false)
const busy = computed(() => pending.value || store.isProtocolAuditExporting)
const message = ref('')
const error = ref('')

async function download() {
  if (busy.value) return
  pending.value = true
  message.value = ''
  error.value = ''
  try {
    const outcome = await store.downloadProtocolAuditJsonl()
    if (outcome === 'empty') message.value = 'Keine neuen Debug-Protokolle vorhanden.'
    if (outcome === 'downloaded') message.value = 'Export abgeschlossen. Die exportierten Debug-Einträge wurden entfernt.'
    if (outcome === 'cleanup-failed') {
      error.value = 'Die Datei wurde exportiert, aber die Debug-Einträge konnten nicht entfernt werden. Sie bleiben gespeichert und können beim nächsten Download erneut enthalten sein.'
    }
  } catch {
    error.value = 'Die Debug-Protokolle konnten nicht exportiert werden. Die Einträge bleiben gespeichert. Bitte erneut versuchen.'
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
.export-button {
  height: auto;
  min-height: 44px;
  white-space: normal;
}
.export-button::part(native) { padding-block: 12px; }
</style>
