<template>
  <DodoContainerCard title="Umgebung" card-in-card v-show="ctx.requireSceneDetails">
    <DodoExaminationList>

      <DodoInputSelect label="Einsatzort" v-model="store.doku.setting.location" lines="inset"
        empty-label="Keine Angabe"
        :options="[
          'Häuslichkeit',
          'Betreutes Wohnen',
          'Pflegeheim',
          { value: 'In Werkhalle', label: 'Werkhalle' },
          'Bahnhof',
          { value: 'Auf Straße', label: 'Straße' },
          { value: 'Auf Fußweg', label: 'Fußweg' },
        ]"
        allow-custom custom-label="Wo?" custom-placeholder="z.B. Fußweg"
        :ime-dictionary="{ autocorrect:['capitalize'] }">
      </DodoInputSelect>

      <DodoInputSelect label="Mobilität" v-model="store.doku.setting.mobility" lines="full"
        empty-label="Normal / k.A."
        :options="[
          { value: 'am Stock mobil', label: 'Am Stock' },
          { value: 'rollatormobil', label: 'Rollator' },
          { value: 'rollstuhlmobil', label: 'Rollstuhl' },
          { value: 'bettlägerig', label: 'Bettlägerig' },
        ]">
      </DodoInputSelect>

      <DodoInputSelectChips label="Vor Ort" v-model="store.doku.setting.helpers" lines="full"
        :options="[
          [ { value: 'nursing', label: 'Pflege' }, 'Ersthelfer' ],
          [ 'Sohn', 'Tochter', 'Kinder' ],
          [ 'Mutter', 'Vater', 'Eltern' ],
          [ 'Ehepartner', 'Lebenspartner' ],
          [ 'Nachbar', 'Kollege', 'Betreuuer' ]
        ]"
        allow-custom custom-label="Wer?" custom-placeholder="z.B. Mama+Onkel"
        :suggestion-symbols="['+']"
        :ime-dictionary="{ autocorrect:['capitalize'] }" empty-label="Keiner">
      </DodoInputSelectChips>

      <DodoInputToggleOptional id="isAlone" label="Lebt allein?" lines="full"
        v-model="store.doku.setting.isAlone" />

      <DodoExaminationItem id="forcedEntryBy" label="Türöffnung" show-line="full"
        :assessed="store.doku.setting.forcedEntryBy.trim() !== ''"
        @select="store.doku.setting.forcedEntryBy = 'Feuerwehr'"
        @activate="forcedEntrySelect?.open()" @remove="store.doku.setting.forcedEntryBy = ''">
        <DodoInputSelect proofreading ref="forcedEntrySelect" label="Türöffnung" v-model="store.doku.setting.forcedEntryBy" lines="none"
          :options="['Feuerwehr', 'Polizei', 'Rettungsdienst', 'Pflegedienst']"
          allow-custom custom-label="Durch wen?" custom-placeholder="z.B. Schlüsseldienst" />
      </DodoExaminationItem>

      <DodoInputToggleOptional id="isBgCase" label="BG-Fall" lines="full"
        v-model="store.doku.setting.isBgCase" />

    </DodoExaminationList>
  </DodoContainerCard>
</template>

<script setup lang="ts">

import { computed, ref } from 'vue'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'

import { useDokuStore } from '@/store/doku'
const store = useDokuStore()
const ctx = computed(() => store.context)
const forcedEntrySelect = ref<InstanceType<typeof DodoInputSelect>>()

</script>
