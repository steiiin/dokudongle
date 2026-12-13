<template>
  <div ref="root" data-stu-limbs>
    <IonItemDivider><IonLabel>Verletzungen</IonLabel></IonItemDivider>
    <div data-inactive-limbs>
      <DodoInputToggleOptional v-for="key in inactiveKeys" :id="`stu-limb-${key}`" :key="key"
        :label="`${limbLabels[key]} verletzt`" :model-value="false" lines="full"
        @update:model-value="setInjured(key, $event)" />
    </div>
    <section v-for="key in activeKeys" :key="key" :data-limb-section="key">
      <IonItemDivider><IonLabel>{{ limbLabels[key] }}</IonLabel></IonItemDivider>
      <DodoInputToggleOptional :id="`stu-limb-${key}`" :label="`${limbLabels[key]} verletzt`"
        :model-value="true" lines="full" @update:model-value="setInjured(key, $event)">
        <template #label-end><DodoBlockSourceShortcut :source="injurySourceIds[key]" /></template>
      </DodoInputToggleOptional>
      <DodoLimbDms :limb-key="key" lines="none" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useDokuStore } from '@/store/doku'
import { injurySourceIds, limbKeys, limbLabels, type LimbKey } from '@/data/blocks/injuries'
const store = useDokuStore()
const root = ref<HTMLElement>()
const activeKeys = computed(() => limbKeys.filter(key => store.doku.sampler.symptoms.trauma.limbs[key].isInjured))
const inactiveKeys = computed(() => limbKeys.filter(key => !store.doku.sampler.symptoms.trauma.limbs[key].isInjured))
async function setInjured(key: LimbKey, enabled: boolean) {
  store.setLimbInjured(key, enabled)
  await nextTick()
  const row = root.value?.querySelector<HTMLElement>(`[data-examination="stu-limb-${key}"]`)
  if (enabled) row?.focus()
  else row?.querySelector<HTMLButtonElement>('.activate-examination')?.focus()
}
</script>
