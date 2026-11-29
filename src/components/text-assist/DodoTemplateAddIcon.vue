<template>
  <span class="template-add-icon" aria-hidden="true">
    <IonIcon :icon="kind === 'category' ? folderOutline : documentTextOutline" color="medium" />
    <IonIcon class="add-mark" :icon="addOutline" color="medium" />
  </span>
</template>

<script setup lang="ts">
import { addOutline, documentTextOutline, folderOutline } from 'ionicons/icons'

defineProps<{ kind: 'category' | 'template' }>()
</script>

<style scoped>
.template-add-icon { position: relative; display: inline-flex; width: 22px; height: 22px; flex-shrink: 0; }
.template-add-icon[slot="start"] { margin-inline-end: 8px; }
ion-icon { font-size: 20px; }
.add-mark { position: absolute; right: -1px; bottom: -1px; font-size: 12px; border-radius: 50%; background: var(--ion-item-background, var(--ion-background-color)); }
</style>
