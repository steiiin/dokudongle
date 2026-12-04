<template>
  <DodoExaminationItem :id="id" :label="label" :assessed="finding.assessed"
    @update:assessed="finding.assessed = $event" show-line="inset">
    <DodoInputToggle v-model="finding.value" lines="none">{{ label }}</DodoInputToggle>
  </DodoExaminationItem>
</template>

<script setup lang="ts">
import type { AssessedValue } from '@/types/protocol/input'
defineProps<{ id: string; label: string; finding: AssessedValue<boolean> }>()
</script>
