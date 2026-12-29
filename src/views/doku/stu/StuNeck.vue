<template>
  <DodoInputToggle id="stu-neck-tenderness" lines="full" :model-value="stu.neck.tenderness.matches(true)"
    @update:model-value="store.setStuSpineTenderness('neck', $event)">Lokaler Druckschmerz (NRS ≥ 5)</DodoInputToggle>
  <DodoInputToggle id="stu-neck-deformity" lines="full" :model-value="stu.neck.deformity.matches(true)"
    @update:model-value="setFinding(stu.neck.deformity, $event)">Deformität/Stufenbildung</DodoInputToggle>
  <DodoInputToggle id="stu-jugular" lines="full" :model-value="store.doku.xaBcde.jugularVenousDistension.matches(true)"
    @update:model-value="setSharedFinding('jugularVenousDistension', $event)">Halsvenenstauung</DodoInputToggle>
  <DodoInputSelectChips label="Hautemphysem" lines="full" empty-label="Nein"
    :model-value="emphysemaSelection" :options="emphysemaOptions" @update:model-value="setEmphysema" />
  <DodoInputToggle id="stu-trachea" lines="none" :model-value="store.doku.xAbcde.trachealDeviation.matches(true)"
    @update:model-value="setSharedFinding('trachealDeviation', $event)">Trachealverschiebung</DodoInputToggle>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDokuStore } from '@/store/doku'
import type { AssessedValue } from '@/types/protocol/input'
import { sharedStuFindings, type SharedStuFinding } from '@/types/protocol/stu'
import type { SelectValue } from '@/components/inputs/DodoInputSelect.vue'

const store = useDokuStore()
const stu = computed(() => store.doku.stu)
const emphysemaOptions = [
  { value: 'neck', label: 'Hals' },
  { value: 'thorax', label: 'Thorax' },
]
const emphysemaSelection = computed(() => {
  if (!store.doku.xaBcde.emphysema.matches(true)) return []
  return stu.value.emphysemaLocations
})

function setFinding(finding: AssessedValue<boolean>, value: boolean) {
  finding.assessed = true
  finding.value = value
  stu.value.regions.neck = 'examined'
}

function setSharedFinding(key: SharedStuFinding, value: boolean) {
  stu.value.automaticSharedAssessments[key] = false
  setFinding(sharedStuFindings(store.doku)[key], value)
}

function setEmphysema(values: SelectValue[]) {
  stu.value.emphysemaLocations = values.filter((value): value is 'neck' | 'thorax' => value === 'neck' || value === 'thorax')
  setSharedFinding('emphysema', stu.value.emphysemaLocations.length > 0)
}
</script>
