<template>
  <div v-for="(title, key) in backLabels" :key="key" :data-stu-field="key">
    <DodoInputToggle :id="`stu-back-${key}`" :model-value="stu.back[key].matches(true)"
      :lines="key === 'guarding' || stu.back[key].matches(true) ? 'none' : 'full'"
      @update:model-value="setFinding(key, $event)">{{ title }}</DodoInputToggle>
    <IonItem v-if="stu.back[key].matches(true)" :lines="key === 'guarding' ? 'none' : 'full'">
      <div class="stu-levels">
        <DodoToggleChip v-for="level in stuBackLevels" :key="level" color="warning"
          :model-value="stu.backLevels[key].includes(level)"
          @update:model-value="toggleLevel(key, level, $event)">{{ level }}</DodoToggleChip>
      </div>
    </IonItem>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDokuStore } from '@/store/doku'
import { stuBackLevels, type StuBackLevel, type StuExamination } from '@/types/protocol/stu'

const store = useDokuStore()
const stu = computed(() => store.doku.stu)
const backLabels = {
  tenderness: 'Lokaler Druckschmerz (NRS ≥ 5)',
  injury: 'Sichtbare Verletzung',
  stepOff: 'Deformität/Stufenbildung',
  guarding: 'Muskelhartspann',
}

function setFinding(key: keyof StuExamination['back'], value: boolean) {
  if (key === 'tenderness') {
    store.setStuSpineTenderness('back', value)
    return
  }
  stu.value.back[key].assessed = true
  stu.value.back[key].value = value
  stu.value.regions.back = 'examined'
}

function toggleLevel(key: keyof StuExamination['back'], level: StuBackLevel, selected: boolean) {
  stu.value.backLevels[key] = stu.value.backLevels[key].filter(value => value !== level)
  if (selected) stu.value.backLevels[key].push(level)
  stu.value.regions.back = 'examined'
}
</script>

<style scoped>
.stu-levels { display: flex; flex-wrap: wrap; padding: .5rem 0; min-width: 0; }
</style>
