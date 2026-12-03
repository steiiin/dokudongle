<template>
  <DodoInputSelectChips v-bind="props" require-selection @update:model-value="updateSelection">
    <template #summary="{ optionCount, selectedOptionCount }">
      {{ optionCount === selectedOptionCount ? 'Alle Anzeigen' : `${selectedOptionCount} Ausgewählt` }}
    </template>
  </DodoInputSelectChips>
</template>

<script setup lang="ts">
import DodoInputSelectChips from './DodoInputSelectChips.vue'
import type { OptionInput, SelectValue } from './DodoInputSelect.vue'

const props = defineProps<{
  modelValue: SelectValue[]
  options: readonly (OptionInput | readonly OptionInput[])[]
  label: string
  labelColor?: string
  description?: string
  lines?: 'full' | 'inset' | 'none'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: SelectValue[]): void
}>()

const updateSelection = (next: SelectValue[]) => {
  const optionValues = [...new Set(props.options.flat()
    .map(option => typeof option === 'object' ? option.value : option)
    .filter(value => value !== ''))]
  if (optionValues.every(value => props.modelValue.includes(value))) {
    // From "show all", the clicked chip starts a specific category selection.
    const removedValues = optionValues.filter(value => !next.includes(value))
    if (removedValues.length === 1) {
      emit('update:modelValue', removedValues)
      return
    }
  }
  emit('update:modelValue', next)
}
</script>
