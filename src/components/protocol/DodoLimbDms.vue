<template>
  <DodoInputSelect :model-value="limb.dms.state" label="pDMS" :options="options" :lines="lines"
    @update:model-value="setState" @ionDismiss="focusDeficit" />
  <IonItem v-if="limb.dms.state === 'gestoert'">
    <DodoInputText proofreading ref="deficitInput" v-model="limb.dms.deficit" label="pDMS-Störung" placeholder="z. B. Taubheit" />
  </IonItem>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useDokuStore } from '@/store/doku'
import type { LimbDmsState, LimbKey } from '@/data/blocks/injuries'
import type { SelectValue } from '@/components/inputs/DodoInputSelect.vue'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
const props = withDefaults(defineProps<{ limbKey: LimbKey; lines?: 'full' | 'inset' | 'none' }>(), { lines: 'full' })
const store = useDokuStore()
const limb = computed(() => store.doku.sampler.symptoms.trauma.limbs[props.limbKey])
const deficitInput = ref<InstanceType<typeof DodoInputText> | null>(null)
let pendingDeficitFocus = false
function setState(value: SelectValue) {
  if (!options.value.some(option => option.value === value)) return
  pendingDeficitFocus = value === 'gestoert' && limb.value.dms.state !== value
  limb.value.dms.state = value as LimbDmsState
}
async function focusDeficit() {
  if (!pendingDeficitFocus) return
  pendingDeficitFocus = false
  // Wait for Ionic to restore select focus and Vue to mount the dependent input.
  await nextTick()
  if (limb.value.dms.state === 'gestoert') deficitInput.value?.setFocus()
}
const options = computed(() => [
  { value: 'iO', label: 'Intakt' }, { value: 'gestoert', label: 'Gestört' }, { value: '', label: 'Nicht anwendbar' },
  ...(limb.value.dms.state === 'unassessed' ? [{ value: 'unassessed', label: 'Nicht erhoben (Altangabe)' }] : []),
  ...(limb.value.dms.state === 'unassessable' ? [{ value: 'unassessable', label: 'Nicht beurteilbar (Altangabe)' }] : []),
])
</script>
