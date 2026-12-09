<template>
  <DodoInputToggle id="stu-pelvis-shock" lines="full" :model-value="pelvis.hasHemodynamicInstability"
    @update:model-value="setFinding('hasHemodynamicInstability', $event)">Patient schockig</DodoInputToggle>
  <DodoInputToggle id="stu-pelvis-mechanism" lines="full" :model-value="pelvis.hasHighEnergyMechanism"
    @update:model-value="setFinding('hasHighEnergyMechanism', $event)">Kinematik plausibel</DodoInputToggle>
  <DodoInputToggle id="stu-pelvis-injury" lines="full" :model-value="pelvis.hasObviousInjuries"
    @update:model-value="setFinding('hasObviousInjuries', $event)">Sichtbare Verletzung</DodoInputToggle>
  <DodoInputToggle id="stu-pelvis-pressure-pain" lines="full" :model-value="pelvis.pressurePain"
    @update:model-value="setFinding('pressurePain', $event)">Druckschmerz</DodoInputToggle>
  <DodoInputToggle id="stu-pelvis-spontaneous-pain" lines="none" :model-value="pelvis.spontaneousPain"
    @update:model-value="setFinding('spontaneousPain', $event)">Spontanschmerz</DodoInputToggle>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDokuStore } from '@/store/doku'

const store = useDokuStore()
const pelvis = computed(() => store.doku.sampler.symptoms.trauma.pelvis)

function setFinding(key: 'hasHemodynamicInstability' | 'hasHighEnergyMechanism' | 'hasObviousInjuries' | 'pressurePain' | 'spontaneousPain', value: boolean) {
  pelvis.value[key] = value
  store.doku.stu.regions.pelvis = 'examined'
}
</script>
