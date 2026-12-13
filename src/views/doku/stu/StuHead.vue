<template>
  <div data-stu-field="ear">
    <DodoInputSelectLR label="Ohren" :left="head.ear.assessed ? head.ear.value.left : ''"
      :right="head.ear.assessed ? head.ear.value.right : ''" :options="dischargeOptions" lines="full"
      @update:left="setEar('left', $event)" @update:right="setEar('right', $event)" />
  </div>
  <div data-stu-field="nose">
    <DodoInputSelect label="Nase" :model-value="noseValue" :options="dischargeOptions" lines="full"
      :description="noseDescription" @update:model-value="setNose" />
  </div>
  <IonItem data-stu-field="periorbital" lines="full">
    <div class="stu-orbital">
      <IonLabel class="ion-text-wrap">Periorbitales Hämatom</IonLabel>
      <div>
        <DodoToggleChip :model-value="head.periorbital.assessed && head.periorbital.value.left" color="warning"
          @update:model-value="setOrbital('left', $event)">Links</DodoToggleChip>
        <DodoToggleChip :model-value="head.periorbital.assessed && head.periorbital.value.right" color="warning"
          @update:model-value="setOrbital('right', $event)">Rechts</DodoToggleChip>
      </div>
    </div>
  </IonItem>
  <DodoInputToggle id="stu-skull" lines="none" v-model="skullDeformity">Schädeldeformität/Stufenbildung</DodoInputToggle>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDokuStore } from '@/store/doku'
import type { Discharge } from '@/types/protocol/stu'
import type { SelectValue } from '@/components/inputs/DodoInputSelect.vue'

const store = useDokuStore()
const stu = computed(() => store.doku.stu)
const head = computed(() => stu.value.head)
const dischargeOptions = [
  { value: 'none', label: 'Frei' }, { value: 'bloody', label: 'Blut' }, { value: 'clear', label: 'Liquor' },
]
const noseValue = computed(() => head.value.nose.assessed && head.value.nose.value.left === head.value.nose.value.right ? head.value.nose.value.left : '')
const noseDescription = computed(() => {
  if (!head.value.nose.assessed) return 'Bisher nicht erhoben'
  if (head.value.nose.value.left === head.value.nose.value.right) return undefined
  const label = (value: Discharge) => dischargeOptions.find(option => option.value === value)!.label
  return `Bisher: links ${label(head.value.nose.value.left)}, rechts ${label(head.value.nose.value.right)}`
})
function examined() { stu.value.regions.head = 'examined' }
function isDischarge(value: SelectValue): value is Discharge { return ['none', 'bloody', 'clear'].includes(String(value)) }
function setEar(side: 'left' | 'right', value: SelectValue) {
  if (!isDischarge(value)) return
  head.value.ear.assessed = true
  head.value.ear.value[side] = value
  examined()
}
function setNose(value: SelectValue) {
  if (!isDischarge(value)) return
  head.value.nose.assessed = true
  head.value.nose.value = { left: value, right: value }
  examined()
}
function setOrbital(side: 'left' | 'right', value: boolean) {
  head.value.periorbital.assessed = true
  head.value.periorbital.value[side] = value
  examined()
}
const skullDeformity = computed({
  get: () => head.value.skullDeformity.matches(true),
  set: (value: boolean) => {
    head.value.skullDeformity.assessed = value
    head.value.skullDeformity.value = value
    examined()
  },
})
</script>

<style scoped>
.stu-orbital { display: flex; align-items: center; flex-wrap: wrap; gap: .25rem .75rem; width: 100%; padding: .25rem 0; }
.stu-orbital > ion-label { flex: 1 1 10rem; }
.stu-orbital > div { margin-inline-start: auto; }
</style>
