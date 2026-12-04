<template>
  <DodoExaminationCard title="STU – Schnelle Traumauntersuchung" data-testid="stu-card">
    <div v-for="(label, region) in stuRegions" :key="region" :data-stu-region="region">
      <DodoItemModal :label="label" :state="summary(region)">
        <StuHead v-if="region === 'head'" />
        <template v-else>
          <DodoInputSelect v-model="stu.regions[region]" label="Untersuchung" :options="statusOptions" lines="full" />
          <template v-if="stu.regions[region] === 'examined'">
            <template v-if="region === 'neck'">
              <StuBoolean id="stu-neck-tenderness" label="Lokaler Druckschmerz" :finding="stu.neck.tenderness" />
              <StuBoolean id="stu-neck-deformity" label="Deformität/Stufenbildung" :finding="stu.neck.deformity" />
              <StuBoolean id="stu-jugular" label="Halsvenenstauung" :finding="store.doku.xaBcde.jugularVenousDistension" />
              <StuBoolean id="stu-emphysema" label="Hautemphysem" :finding="store.doku.xaBcde.emphysema" />
              <IonItem v-if="store.doku.xaBcde.emphysema.matches(true)">
                <IonLabel>Lokalisation Hautemphysem</IonLabel>
                <DodoToggleChip v-for="(siteLabel, site) in emphysemaSites" :key="site" color="warning"
                  :model-value="stu.emphysemaLocations.includes(site)" @update:model-value="toggleEmphysemaSite(site, $event)">{{ siteLabel }}</DodoToggleChip>
              </IonItem>
              <StuBoolean id="stu-trachea" label="Trachealverschiebung" :finding="store.doku.xAbcde.trachealDeviation" />
            </template>

            <template v-if="region === 'thorax'">
              <StuBoolean v-for="(title, key) in thoraxLabels" :id="`stu-thorax-${key}`" :key="key" :label="title" :finding="stu.thorax[key]" />
              <DodoInputToggle v-model="trauma.thorax.hasUnstableChestWall" lines="full">Thoraxwandinstabilität (zwei Ebenen)</DodoInputToggle>
              <IonItem lines="none"><IonLabel class="ion-text-wrap">Hautemphysem wird unter Hals/HWS mit Lokalisation erfasst. Auskultation und paradoxe Atmung stehen unter B.</IonLabel></IonItem>
            </template>

            <template v-if="region === 'abdomen'">
              <StuBoolean id="stu-abdomen-penetrating" label="Penetrierende Verletzung" :finding="stu.abdomen.penetrating" />
              <StuBoolean id="stu-abdomen-distended" label="Aufgetrieben" :finding="stu.abdomen.distended" />
              <StuBoolean id="stu-abdomen-tenderness" label="Druckdolenz" :finding="stu.abdomen.tenderness" />
              <DodoExaminationItem id="stu-abdominal-exam" label="Bauchschmerz / Abwehrspannung / Peristaltik" v-model:assessed="store.doku.xabcdE.abdominal.assessed">
                <BlockBauchschmerzCard trauma />
              </DodoExaminationItem>
            </template>

            <template v-if="region === 'pelvis'">
              <DodoInputToggle v-model="trauma.pelvis.hasObviousInjuries">Sichtbare Verletzung</DodoInputToggle>
              <DodoInputToggle v-model="trauma.pelvis.spontaneousPain">Spontanschmerz</DodoInputToggle>
              <DodoInputToggle v-model="trauma.pelvis.pressurePain">Druckschmerz</DodoInputToggle>
              <DodoInputToggle v-model="trauma.pelvis.hasHemodynamicInstability">Patient schockig?</DodoInputToggle>
              <DodoInputToggle v-model="trauma.pelvis.hasHighEnergyMechanism">Kinematik plausibel?</DodoInputToggle>
              <IonItem><IonLabel class="ion-text-wrap">S-KIPS: Schock und passende Kinematik, auffällige Inspektion/Palpation oder Schmerz.</IonLabel></IonItem>
            </template>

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

            <template v-if="region === 'back'">
              <IonItem><IonLabel class="ion-text-wrap">Rückenuntersuchung spätestens bei Umlagerung.</IonLabel></IonItem>
              <template v-for="(title, key) in backLabels" :key="key">
                <StuBoolean :id="`stu-back-${key}`" :label="title" :finding="stu.back[key]" />
                <IonItem v-if="stu.back[key].matches(true)">
                  <div class="stu-levels">
                    <span>Ungefähre Höhe: {{ title }}</span>
                    <div>
                      <DodoToggleChip v-for="level in stuBackLevels" :key="level" color="warning"
                        :model-value="stu.backLevels[key].includes(level)" @update:model-value="toggleLevel(key, level, $event)">{{ level }}</DodoToggleChip>
                    </div>
                  </div>
                </IonItem>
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
import { stuRegions, stuBackLevels, type StuRegion, type StuBackLevel, type StuExamination } from '@/types/protocol/stu'
import BlockBauchschmerzCard from '../blocks/BlockBauchschmerzCard.vue'
import StuHead from './StuHead.vue'
const store = useDokuStore()
const stu = computed(() => store.doku.stu)
const trauma = computed(() => store.doku.sampler.symptoms.trauma)
const statusOptions = [{ value: 'examined', label: 'Untersucht' }, { value: 'unexamined', label: 'Nicht untersucht' }, { value: 'unassessable', label: 'Nicht beurteilbar' }]
const emphysemaSites = { neck: 'Hals', thorax: 'Thorax' }
const thoraxLabels = { penetrating: 'Penetrierende Verletzung', openWound: 'Offene Thoraxwunde', suckingWound: 'Luftsaugende Wunde', asymmetric: 'Asymmetrische Thoraxexkursion', tenderness: 'Druckdolenz', crepitation: 'Krepitation' }
const limbLabels = { armLeft: 'Arm links', armRight: 'Arm rechts', legLeft: 'Bein links', legRight: 'Bein rechts' }
const dmsOptions = [{ value: 'iO', label: 'Intakt' }, { value: 'gestoert', label: 'Gestört' }, { value: '', label: 'Nicht beurteilbar' }]
const thighSides = { left: 'links', right: 'rechts' }
const thighLabels = { swelling: 'Schwellung', deformity: 'Fehlstellung', tenderness: 'Druckschmerz', instability: 'Instabilität', crepitation: 'Krepitation' }
const backLabels = { injury: 'Sichtbare Verletzung', stepOff: 'Stufenbildung', tenderness: 'Druckschmerz', guarding: 'Muskelhartspann' }
function summary(region: StuRegion): string {
  const summary = store.stuResult.regions[region].summary
  if (region !== 'head') return summary
  const head = trauma.value.head
  const history = head.isInjuryPlausible ? head.headState.title : ''
  const headache = head.isInjuryPlausible && store.context.hasHeadache ? 'Kopfschmerzen' : ''
  const examination = summary === 'Unauffällig' && (head.hasSHTIndicators || headache) ? '' : summary
  return [examination, history, headache].filter(Boolean).join('; ')
}
function toggleEmphysemaSite(site: 'neck' | 'thorax', selected: boolean) {
  stu.value.emphysemaLocations = stu.value.emphysemaLocations.filter(value => value !== site)
  if (selected) stu.value.emphysemaLocations.push(site)
}
function toggleLevel(key: keyof StuExamination['back'], level: StuBackLevel, selected: boolean) {
  stu.value.backLevels[key] = stu.value.backLevels[key].filter(value => value !== level)
  if (selected) stu.value.backLevels[key].push(level)
}
</script>

<style scoped>
ion-card { --card-bg: #f28e2b60; }
.stu-levels { padding: .5rem 0; min-width: 0; }
.stu-levels > div { display: flex; flex-wrap: wrap; }
</style>
