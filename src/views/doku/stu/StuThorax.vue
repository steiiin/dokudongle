<template>
  <DodoInputToggle id="stu-thorax-penetrating" lines="full" :model-value="thorax.penetrating.matches(true)"
    @update:model-value="setFinding('penetrating', $event)">Penetrierende Verletzung</DodoInputToggle>
  <DodoInputToggle v-if="thorax.penetrating.matches(true)" id="stu-thorax-suckingWound" lines="full"
    :model-value="thorax.suckingWound.matches(true)" @update:model-value="setFinding('suckingWound', $event)">Luftsaugende Wunde</DodoInputToggle>
  <DodoInputToggle id="stu-thorax-asymmetric" lines="full" :model-value="thorax.asymmetric.matches(true)"
    @update:model-value="setFinding('asymmetric', $event)">Asymmetrische Thoraxexkursion</DodoInputToggle>
  <DodoInputToggle id="stu-thorax-tenderness" lines="full" :model-value="thorax.tenderness.matches(true)"
    @update:model-value="setFinding('tenderness', $event)">Druckdolenz</DodoInputToggle>
  <DodoInputToggle id="stu-thorax-crepitation" lines="full" :model-value="thorax.crepitation.matches(true)"
    @update:model-value="setFinding('crepitation', $event)">Krepitation</DodoInputToggle>
  <DodoInputToggle id="stu-thorax-instability" lines="none" v-model="unstableChestWall">Thoraxwandinstabilität</DodoInputToggle>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDokuStore } from '@/store/doku'
import type { StuExamination } from '@/types/protocol/stu'

const store = useDokuStore()
const stu = computed(() => store.doku.stu)
const thorax = computed(() => stu.value.thorax)

function setFinding(key: keyof StuExamination['thorax'], value: boolean) {
  thorax.value[key].assessed = true
  thorax.value[key].value = value
  if (key === 'penetrating' && !value) {
    thorax.value.suckingWound.assessed = true
    thorax.value.suckingWound.value = false
  }
  stu.value.regions.thorax = 'examined'
}

const unstableChestWall = computed({
  get: () => store.doku.sampler.symptoms.trauma.thorax.hasUnstableChestWall,
  set: (value: boolean) => {
    store.doku.sampler.symptoms.trauma.thorax.hasUnstableChestWall = value
    stu.value.regions.thorax = 'examined'
  },
})
</script>
