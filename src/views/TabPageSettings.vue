<template>
  <IonPage>
    <IonHeader :mode="mainHeaderMode" class="main-app-header">
      <IonToolbar>
        <div class="with-badge">
          <IonTitle>Einstellungen</IonTitle>
        </div>
        <DodoSendAction />
      </IonToolbar>
    </IonHeader>
    <IonContent
      :fullscreen="true"
      :class="{ 'dongle-connecting': store.isDongleConnecting }"
    >
      <DongleSettingsCard />
      <SeparatedOutputSettingsCard />
      <SpellcheckerSettingsCard />
      <ProtocolHistorySettingsCard />
      <DebugSettingsCard />
    </IonContent>
  </IonPage>
</template>

<script setup lang="ts">
import ProtocolHistorySettingsCard from '@/views/settings/ProtocolHistorySettingsCard.vue'
import DebugSettingsCard from '@/views/settings/DebugSettingsCard.vue'
import SpellcheckerSettingsCard from '@/views/settings/SpellcheckerSettingsCard.vue'
import DongleSettingsCard from '@/views/settings/DongleSettingsCard.vue'
import SeparatedOutputSettingsCard from '@/views/settings/SeparatedOutputSettingsCard.vue'
import { useDokuStore } from '@/store/doku'
import { getMainHeaderMode } from '@/utils/ionic-mode'

const mainHeaderMode = getMainHeaderMode()
const store = useDokuStore()
</script>

<style scoped>
.with-badge ion-title {
  flex: 0 1 auto;
  min-width: 0;
}

.with-badge :deep(.badge) {
  flex-shrink: 0;
}

@media (max-width: 360px) {
  .with-badge ion-title {
    font-size: 1rem;
    padding-inline-start: 12px;
  }
}

.dongle-connecting {
  filter: blur(4px);
}
</style>
