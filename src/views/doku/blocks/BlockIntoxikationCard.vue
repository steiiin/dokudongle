<template>
  <DodoItemModal ref="modal" label="Intoxikation möglich?" modal-label="Intoxikation möglich?" lines="none"
    :state="store.intoxicationSummary || store.doku.xabcDe.intoxication.value || 'Keine Angabe'">
    <IonItemDivider><IonLabel>Substanz</IonLabel></IonItemDivider>
    <IonItem>
      <div class="chip-container">
        <DodoToggleChip v-for="substance in intoxicationSubstances" :key="substance.value"
          :model-value="details.substances[substance.value].enabled"
          @update:model-value="setSubstance(substance.value, $event)">
          {{ substance.label }}
        </DodoToggleChip>
      </div>
    </IonItem>
    <IonItem v-if="details.substances.other.enabled">
      <DodoInputText proofreading v-model="details.otherName" label="Sonstige Substanz" placeholder="Substanzbezeichnung" />
    </IonItem>

    <template v-for="substance in selectedSubstances" :key="substance.value">
      <IonItemDivider>
        <IonLabel>{{ substance.value === 'other' ? details.otherName.trim() || 'Sonstige' : substance.label }}</IonLabel>
      </IonItemDivider>
      <DodoInputSelect :model-value="details.substances[substance.value].basis" label="Grundlage"
        :options="intoxicationBasisOptions"
        @update:model-value="setBasis(substance.value, $event)"
        @ionDismiss="focusAfterSelection(substance.value)" />
      <IonItem v-if="details.substances[substance.value].basis === 'suspected'">
        <DodoInputText proofreading :ref="input => setInput(substance.value, 'suspected', input)"
          :model-value="details.substances[substance.value].reasons.join(', ')"
          @update:model-value="details.substances[substance.value].reasons = $event.trim() ? [$event] : []"
          label="Verdachtshinweise" placeholder="Verdachtshinweise angeben" />
      </IonItem>
      <IonItem v-if="details.substances[substance.value].basis === 'confirmed'">
        <DodoInputText :ref="input => setInput(substance.value, 'confirmed', input)"
          v-model="details.substances[substance.value].amount" label="Menge" placeholder="Menge angeben" />
      </IonItem>
      <template v-if="substance.value === 'alcohol' && details.substances.alcohol.basis === 'positive'">
        <IonItem>
          <DodoInputText :ref="input => setInput('alcohol', 'positive', input)"
            v-model="details.substances.alcohol.testResult" label="Testergebnis" placeholder="Ergebnis angeben" />
        </IonItem>
        <IonItem>
          <div class="chip-container">
            <IonChip v-for="unit in ['mg/dl', 'Promille']" :key="unit" outline color="primary"
              role="button" tabindex="0" @click="insertUnit(unit)"
              @keydown.enter.prevent="insertUnit(unit)" @keydown.space.prevent="insertUnit(unit)">
              {{ unit }}
            </IonChip>
          </div>
        </IonItem>
      </template>
    </template>

    <IonItem v-if="store.doku.xabcDe.intoxication.value">
      <DodoInputText proofreading v-model="store.doku.xabcDe.intoxication.value" label="Bisherige Angabe" />
    </IonItem>
  </DodoItemModal>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, type ComponentPublicInstance } from 'vue'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
import DodoItemModal from '@/components/ui/DodoItemModal.vue'
import { useDokuStore } from '@/store/doku'
import { intoxicationSubstances, intoxicationBasisOptions } from '@/data/blocks/intoxikation'
import type { IntoxicationBasis, IntoxicationSubstance } from '@/types/blocks/intoxikation'

const store = useDokuStore()
const modal = ref<InstanceType<typeof DodoItemModal>>()
defineExpose({ open: () => modal.value?.open() })
const details = computed(() => store.doku.textAreaBlocks.intoxikation.details)
const selectedSubstances = computed(() => intoxicationSubstances.filter(substance => details.value.substances[substance.value].enabled))

const inputs = new Map<string, InstanceType<typeof DodoInputText>>()
const pendingFocus = new Set<IntoxicationSubstance>()
const setInput = (key: IntoxicationSubstance, basis: IntoxicationBasis, input: Element | ComponentPublicInstance | null) => {
  const id = `${key}.${basis}`
  if (input) inputs.set(id, input as InstanceType<typeof DodoInputText>)
  else inputs.delete(id)
}
const focusInput = async (key: IntoxicationSubstance) => {
  await nextTick()
  const substance = details.value.substances[key]
  if (substance.enabled) inputs.get(`${key}.${substance.basis}`)?.setFocus?.()
}
const setSubstance = (key: IntoxicationSubstance, enabled: boolean) => {
  pendingFocus.delete(key)
  store.setIntoxicationSubstance(key, enabled)
  if (enabled) void focusInput(key)
}
const setBasis = (key: IntoxicationSubstance, value: string | number) => {
  if (!intoxicationBasisOptions.some(option => option.value === value)) return
  pendingFocus.add(key)
  store.setIntoxicationBasis(key, value)
}
const focusAfterSelection = (key: IntoxicationSubstance) => {
  if (pendingFocus.delete(key)) void focusInput(key)
}
const insertUnit = (unit: string) => {
  const result = details.value.substances.alcohol.testResult.trim().replace(/(?:mg\/dl|Promille)$/i, '').trimEnd()
  details.value.substances.alcohol.testResult = [result, unit].filter(Boolean).join(' ')
  void focusInput('alcohol')
}
</script>

<style scoped>
.chip-container {
  padding-block: .5rem;
}
</style>
