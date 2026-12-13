<template>
  <DodoExaminationCard title="STU – Schnelle Traumauntersuchung" data-testid="stu-card">
    <div v-for="(label, region) in stuRegions" :key="region" :data-stu-region="region">
      <DodoItemModal :label="label" :state="store.stuResult.regions[region].summary">
        <StuHead v-if="region === 'head'" />
        <StuNeck v-else-if="region === 'neck'" />
        <StuThorax v-else-if="region === 'thorax'" />
        <StuAbdomen v-else-if="region === 'abdomen'" />
        <StuPelvis v-else-if="region === 'pelvis'" />
        <StuBack v-else-if="region === 'back'" />
        <StuLimbs v-else-if="region === 'limbs'" />
      </DodoItemModal>
    </div>
  </DodoExaminationCard>
</template>

<script setup lang="ts">
import { useDokuStore } from '@/store/doku'
import { stuRegions } from '@/types/protocol/stu'
import StuLimbs from './StuLimbs.vue'
import StuAbdomen from './StuAbdomen.vue'
import StuBack from './StuBack.vue'
import StuHead from './StuHead.vue'
import StuNeck from './StuNeck.vue'
import StuPelvis from './StuPelvis.vue'
import StuThorax from './StuThorax.vue'
const store = useDokuStore()
</script>

<style scoped>
ion-card { --card-bg: #f28e2b60; }
</style>
