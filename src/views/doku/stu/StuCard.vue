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
        <template v-else>
          <DodoInputSelect v-model="stu.regions[region]" label="Untersuchung" :options="statusOptions" lines="full" />
          <template v-if="stu.regions[region] === 'examined'">
            <template v-if="region === 'limbs'">
              <template v-for="(limbLabel, key) in limbLabels" :key="key">
                <IonItemDivider><IonLabel>{{ limbLabel }}</IonLabel></IonItemDivider>
                <DodoInputToggle v-model="trauma.limbs[key].isInjured">Verletzung</DodoInputToggle>
                <DodoInputSelect v-model="trauma.limbs[key].dms.state" :label="`pDMS ${limbLabel}`" :options="dmsOptions" />
                <IonItem v-if="trauma.limbs[key].dms.state === 'gestoert'"><DodoInputText v-model="trauma.limbs[key].dms.deficit" label="pDMS-Störung" placeholder="z. B. Taubheit" /></IonItem>
              </template>
              <template v-for="(sideLabel, side) in thighSides" :key="side">
                <IonItemDivider><IonLabel>Oberschenkel {{ sideLabel }}</IonLabel></IonItemDivider>
                <StuBoolean v-for="(title, key) in thighLabels" :id="`stu-thigh-${side}-${key}`" :key="key" :label="title" :finding="stu.thighs[side][key]" />
              </template>
            </template>
          </template>
        </template>
      </DodoItemModal>
    </div>
  </DodoExaminationCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDokuStore } from '@/store/doku'
import { stuRegions } from '@/types/protocol/stu'
import StuAbdomen from './StuAbdomen.vue'
import StuBack from './StuBack.vue'
import StuHead from './StuHead.vue'
import StuNeck from './StuNeck.vue'
import StuPelvis from './StuPelvis.vue'
import StuThorax from './StuThorax.vue'
const store = useDokuStore()
const stu = computed(() => store.doku.stu)
const trauma = computed(() => store.doku.sampler.symptoms.trauma)
const statusOptions = [{ value: 'examined', label: 'Untersucht' }, { value: 'unexamined', label: 'Nicht untersucht' }, { value: 'unassessable', label: 'Nicht beurteilbar' }]
const limbLabels = { armLeft: 'Arm links', armRight: 'Arm rechts', legLeft: 'Bein links', legRight: 'Bein rechts' }
const dmsOptions = [{ value: 'iO', label: 'Intakt' }, { value: 'gestoert', label: 'Gestört' }, { value: '', label: 'Nicht beurteilbar' }]
const thighSides = { left: 'links', right: 'rechts' }
const thighLabels = { swelling: 'Schwellung', deformity: 'Fehlstellung', tenderness: 'Druckschmerz', instability: 'Instabilität', crepitation: 'Krepitation' }
</script>

<style scoped>
ion-card { --card-bg: #f28e2b60; }
</style>
