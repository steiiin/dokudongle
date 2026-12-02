<template>
  <IonApp>
    <main v-if="startup.state.status === 'loading'" class="startup-screen" role="status" aria-live="polite">
      <IonIcon class="startup-hourglass" :icon="hourglassOutline" aria-hidden="true" />
    </main>

    <main v-else-if="startup.state.status === 'error'" class="startup-screen startup-error" role="alert">
      <h1>Start fehlgeschlagen</h1>
      <p>{{ startup.state.errorMessage }}</p>
      <button type="button" :class="{ 'dd-ripple-surface ion-activatable': rippleEnabled }" @click="startup.reload">
        App neu laden
        <IonRippleEffect v-if="rippleEnabled" aria-hidden="true" />
      </button>
    </main>

    <IonRouterOutlet v-else />
  </IonApp>
</template>

<script setup lang="ts">
import { nextTick, onMounted } from 'vue'
import { Capacitor } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'
import { IonApp, IonIcon, IonRippleEffect, IonRouterOutlet } from '@ionic/vue'
import { hourglassOutline } from 'ionicons/icons'

import { appStartup } from '@/services/app-startup'
import { useProofreadingSettingsStore } from '@/store/proofreading-settings'
import { isMaterialMode } from '@/utils/ripple'

const startup = appStartup
const proofreadingSettings = useProofreadingSettingsStore()
const rippleEnabled = isMaterialMode()

const waitForFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

onMounted(async () => {
  // Die Ladeansicht übernehmen, bevor der native Startbildschirm ausgeblendet wird.
  await nextTick()

  if (Capacitor.isNativePlatform()) {
    void SplashScreen.hide()
      .catch(error => console.warn('[startup] Could not hide the native splash screen.', error))
  }

  // Der Webansicht Gelegenheit zum Zeichnen geben, bevor Speicherzugriffe oder Routenverarbeitung beginnen.
  await waitForFrame()
  void proofreadingSettings.hydrate()
    .catch(error => console.warn('[startup] Could not load proofreading settings.', error))
  void startup.start()
})
</script>

<style scoped>
.startup-screen {
  position: absolute;
  inset: 0;
  z-index: 999;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
  box-sizing: border-box;
  padding: 2rem;
  background-color: var(--ion-background-color, #121212);
  color: var(--ion-text-color, #fff);
  text-align: center;
}

.startup-screen p,
.startup-screen h1 {
  margin: 0;
}

.startup-hourglass {
  width: 2rem;
  height: 2rem;
  color: currentColor;
  opacity: 0.9;
}

.startup-error h1 {
  font-size: 1.35rem;
}

.startup-error p {
  max-width: 32rem;
  line-height: 1.5;
}

.startup-error button {
  min-height: 44px;
  border: 0;
  border-radius: 4px;
  padding: 0.75rem 1rem;
  background: var(--ion-color-primary, #4d8dff);
  color: var(--ion-color-primary-contrast, #000);
  font: inherit;
  font-weight: 600;
}
</style>
