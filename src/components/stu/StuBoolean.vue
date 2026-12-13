<template>
  <DodoExaminationItem :id="id" :label="label" :assessed="finding.assessed"
    @update:assessed="setAssessed" show-line="inset">
    <DodoInputToggle :model-value="finding.value" @update:model-value="setValue" lines="none">{{ label }}</DodoInputToggle>
  </DodoExaminationItem>
</template>

<script setup lang="ts">
import type { AssessedValue } from '@/types/protocol/input'
const props = defineProps<{ id: string; label: string; finding: AssessedValue<boolean> }>()
const emit = defineEmits<{ 'user-change': [finding: { assessed: boolean; value: boolean }] }>()

function setAssessed(assessed: boolean) {
  props.finding.assessed = assessed
  emit('user-change', { assessed, value: props.finding.value })
}

function setValue(value: boolean) {
  props.finding.value = value
  emit('user-change', { assessed: props.finding.assessed, value })
}
</script>
