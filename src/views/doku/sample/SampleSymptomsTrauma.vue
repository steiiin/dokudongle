<template>
  <div>

    <SampleSymptomsHead />

    <IonCard class="stu-spine">

      <IonCardHeader>
        <IonCardTitle>Wirbelsäule</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        <IonList lines="inset">

          <DodoInputToggle :lines="stepline(store.doku.sampler.symptoms.trauma.spine.hasObviousSevereInjury)" v-model="store.doku.sampler.symptoms.trauma.spine.hasObviousSevereInjury">
            Offensichtlich Schwerverletzt?
          </DodoInputToggle>

          <template v-if="!store.doku.sampler.symptoms.trauma.spine.hasObviousSevereInjury">

            <DodoInputToggle :lines="stepline(store.doku.sampler.symptoms.trauma.spine.needPainTreatment)" v-model="store.doku.sampler.symptoms.trauma.spine.needPainTreatment">
              Wirbelsäulenschmerz <b>(NRS &ge; 5)</b>?
            </DodoInputToggle>

            <template v-if="!store.doku.sampler.symptoms.trauma.spine.needPainTreatment">

              <DodoInputToggle :lines="stepline(store.doku.sampler.symptoms.trauma.spine.hasFallFromOver3m)" v-model="store.doku.sampler.symptoms.trauma.spine.hasFallFromOver3m">
                Sturz <b>&gt; 3m</b>?
              </DodoInputToggle>

              <template v-if="!store.doku.sampler.symptoms.trauma.spine.hasFallFromOver3m">

                <DodoInputToggle :lines="stepline(store.doku.sampler.symptoms.trauma.spine.hasSupraclavicularInjury)" v-model="store.doku.sampler.symptoms.trauma.spine.hasSupraclavicularInjury">
                  Supraklavikuläre Verletzung?
                </DodoInputToggle>

                <template v-if="!store.doku.sampler.symptoms.trauma.spine.hasSupraclavicularInjury">

                  <DodoInputToggle lines="full" v-model="store.doku.sampler.symptoms.trauma.spine.hasSevereThoracoabdominalInjury">
                    Schwere thorakoabdominelle Verletzung?
                  </DodoInputToggle>

                </template>

              </template>

            </template>

          </template>

          <DodoStateItem :lines="store.doku.sampler.symptoms.trauma.spine.isImmoYellow ? 'full' : 'none'"
            :title="store.doku.sampler.symptoms.trauma.spine.immoState.title"
            :description="store.doku.sampler.symptoms.trauma.spine.immoState.description">
          </DodoStateItem>

          <template v-if="store.doku.sampler.symptoms.trauma.spine.isImmoYellow">

            <DodoInputSelect v-model="store.doku.sampler.symptoms.trauma.spine.usedImmo"
              label="Immobilisierung" lines="inset"
              :options="[
                { value: '', label: 'Keine' },
                { value: 'Vakuummatratze/Headblock', label: 'VM+Headblock' },
                { value: 'Vakuummatratze/StifNeck', label: 'VM+StifNeck' },
                { value: 'Spineboard/Headblock', label: 'Spineboard' },
                { value: 'Vakuummatratze während Transport', label: 'VM beim Transport' },
                { value: 'Komfortlagerung', label: 'Komfortlagerung' },
              ]"
              allow-custom custom-label="Womit?" custom-placeholder="z.B. Unterpolsterung"
              :ime-dictionary="{ autocorrect:['capitalize'] }">
            </DodoInputSelect>

            <DodoInputSelect v-model="store.doku.sampler.symptoms.trauma.spine.usedExtrication"
              label="Extraktion" lines="none"
              :options="[
                { value: '', label: 'Nicht Notwendig' },
                { value: 'SelfExtrication', label: 'Selbstbefreiung' },
                { value: 'achsengerechte Umlagerung', label: 'Achsengerechte Umlagerung' },
              ]"
              allow-custom custom-label="Wie?" custom-placeholder="z.B. Rettung durch Höhenrettung"
              :ime-dictionary="{ /* IME aktivieren */ }">
            </DodoInputSelect>

          </template>

        </IonList>

      </IonCardContent>
    </IonCard>

  </div>
</template>

<script setup lang="ts">

import SampleSymptomsHead from './SampleSymptomsHead.vue'
import { useDokuStore } from '@/store/doku'
const store = useDokuStore()

// ############################################################################

const stepline = (expr: boolean): 'full' | 'inset' => expr ? 'full' : 'inset'

// ############################################################################

</script>
