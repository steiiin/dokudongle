<template>
  <DodoInputToggle id="stu-abdomen-penetrating" lines="full" :model-value="abdomen.penetrating.matches(true)"
    @update:model-value="setFinding('penetrating', $event)">Penetrierende Verletzung</DodoInputToggle>
  <DodoInputToggle id="stu-abdomen-distended" lines="full" :model-value="abdomen.distended.matches(true)"
    @update:model-value="setFinding('distended', $event)">Aufgetrieben</DodoInputToggle>
  <DodoInputToggle id="stu-abdomen-pain" lines="none" :model-value="store.context.hasAbdominalIssue"
    @update:model-value="setPain">
    Bauchschmerz
    <template #label-end><DodoBlockSourceShortcut source="bauchschmerz" /></template>
  </DodoInputToggle>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDokuStore } from '@/store/doku'

const store = useDokuStore()
const abdomen = computed(() => store.doku.stu.abdomen)

function setFinding(key: 'penetrating' | 'distended', value: boolean) {
  abdomen.value[key].assessed = true
  abdomen.value[key].value = value
  store.doku.stu.regions.abdomen = 'examined'
}

function setPain(value: boolean) {
  store.setStuAbdominalPainEnabled(value)
  store.doku.stu.regions.abdomen = 'examined'
}
</script>
