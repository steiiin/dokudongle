<template>
  <div>

    <SampleSymptomsHead />

    <IonCard class="stu-spine">

      <IonCardHeader>
        <IonCardTitle>Wirbelsäule</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        <IonList>

          <DodoInputToggleOptional id="symptom-spine-severe-injury" label="Offensichtlich schwerverletzt?"
            lines="full" :model-value="store.doku.sampler.symptoms.trauma.spine.hasObviousSevereInjury"
            @update:model-value="store.setSpineCriterion('hasObviousSevereInjury', $event)" />

          <template v-if="!store.doku.sampler.symptoms.trauma.spine.hasObviousSevereInjury">

            <DodoInputToggleOptional id="symptom-spine-pain" label="Wirbelsäulenschmerz (NRS ≥ 5)?"
              lines="full" :model-value="store.doku.sampler.symptoms.trauma.spine.needPainTreatment"
              @update:model-value="store.setSpineCriterion('needPainTreatment', $event)" />

            <template v-if="!store.doku.sampler.symptoms.trauma.spine.needPainTreatment">

              <DodoInputToggleOptional id="symptom-spine-fall" label="Sturz > 3m?"
                lines="full" :model-value="store.doku.sampler.symptoms.trauma.spine.hasFallFromOver3m"
                @update:model-value="store.setSpineCriterion('hasFallFromOver3m', $event)" />

              <template v-if="!store.doku.sampler.symptoms.trauma.spine.hasFallFromOver3m">

                <DodoInputToggleOptional id="symptom-spine-supraclavicular" label="Supraklavikuläre Verletzung?"
                  lines="full" :model-value="store.doku.sampler.symptoms.trauma.spine.hasSupraclavicularInjury"
                  @update:model-value="store.setSpineCriterion('hasSupraclavicularInjury', $event)" />

                <template v-if="!store.doku.sampler.symptoms.trauma.spine.hasSupraclavicularInjury">

                  <DodoInputToggleOptional id="symptom-spine-thoracoabdominal" label="Schwere thorakoabdominelle Verletzung?"
                    :lines="store.doku.sampler.symptoms.trauma.spine.usedImmo ? 'full' : 'none'"
                    :model-value="store.doku.sampler.symptoms.trauma.spine.hasSevereThoracoabdominalInjury"
                    @update:model-value="store.setSpineCriterion('hasSevereThoracoabdominalInjury', $event)" />

                </template>

              </template>

            </template>

          </template>

          <!-- <DodoStateItem :lines="store.doku.sampler.symptoms.trauma.spine.isImmoYellow ? 'full' : 'none'"
            :title="store.doku.sampler.symptoms.trauma.spine.immoState.title"
            :description="store.doku.sampler.symptoms.trauma.spine.immoState.description">
          </DodoStateItem> -->

          <template v-if="store.doku.sampler.symptoms.trauma.spine.isImmoRed || store.doku.sampler.symptoms.trauma.spine.isImmoYellow">

            <DodoInputSelect v-model="store.doku.sampler.symptoms.trauma.spine.usedImmo"
              label="Immobilisierung" lines="full"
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

</script>
