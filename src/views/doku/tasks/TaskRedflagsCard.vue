<template>
  <IonCard>
    <IonCardHeader>
      <IonCardTitle lang="de">{{ title }}</IonCardTitle>
    </IonCardHeader>
    <IonCardContent>

      <DodoInputRedflags v-model="store.doku.redflags" @selection-open-change="onSelectionOpenChange" />

    </IonCardContent>
  </IonCard>
</template>

<script setup lang="ts">

import { computed, watch } from 'vue'

import { tryScrollingToBottom } from '@/utils/input'

import { useDokuStore } from '@/store/doku'
const store = useDokuStore()

// ############################################################################

const title = computed(() => store.doku.redflags.noTransportType === 'Verweigerung'
  ? 'Aufklärung (Transport\u00adverweigerung)' : 'Aufklärung (BvO)')

// ############################################################################

let selectionOpen = false
let scrollPending = false
const onSelectionOpenChange = (open: boolean) => {
  selectionOpen = open
  if (open || !scrollPending) return
  scrollPending = false
  if (store.context.requireRedflags && store.doku.redflags.noTransportType) void tryScrollingToBottom()
}

watch(() => [
  store.doku.redflags.choosenScenarios.length,
  JSON.stringify(store.doku.redflags.scenarioSelections),
  store.doku.redflags.choosenSignals.length,
  store.doku.redflags.noTransportType,
  store.doku.redflags.removedMajorSignals?.length ?? 0,
  store.doku.redflags.removedMinorSignals?.length ?? 0,
  store.doku.redflags.removedMajorSignalIds.length,
  store.doku.redflags.removedMinorSignalIds.length,
  store.doku.redflags.disableMinorBlock
], async (newV, oldV) => {

  // Flavor changes happen at the top of the form; keep the user's position there.
  if (!store.context.requireRedflags || !newV[3] || newV[3] !== oldV[3]) {
    scrollPending = false
    return
  }
  const changed = oldV.toString() != newV.toString()
  if (!changed) { return }
  if (selectionOpen) {
    scrollPending = true
    return
  }
  await tryScrollingToBottom()

})

</script>

<style scoped>
ion-card-title {
  hyphens: manual;
}
</style>
