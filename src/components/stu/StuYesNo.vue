<template>
  <IonItem :data-stu-boolean="id" :data-documented="modelValue !== null" lines="full">
    <div class="stu-choice">
      <div class="stu-choice-label" :class="{ 'stu-choice-muted': modelValue === null }">
        {{ label.replaceAll('/', '/\u200b') }}<slot name="label-end" />
      </div>
      <div class="stu-choice-options">
        <DodoToggleChip :model-value="modelValue === true" :color="modelValue === true ? 'warning' : 'medium'"
          :aria-label="`${label}: Ja`" @update:model-value="emit('update:modelValue', $event ? true : null)">Ja</DodoToggleChip>
        <DodoToggleChip :model-value="modelValue === false" :color="modelValue === false ? 'success' : 'medium'"
          :aria-label="`${label}: Nein`" @update:model-value="emit('update:modelValue', $event ? false : null)">Nein</DodoToggleChip>
      </div>
    </div>
  </IonItem>
</template>

<script setup lang="ts">
defineProps<{ id: string; label: string; modelValue: boolean | null }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean | null] }>()
</script>

<style scoped>
.stu-choice { display: flex; align-items: center; flex-wrap: wrap; gap: .25rem .75rem; width: 100%; padding: .25rem 0; }
.stu-choice-label { flex: 1 1 11rem; overflow-wrap: anywhere; }
.stu-choice-muted { color: var(--ion-color-medium); }
.stu-choice-options { display: flex; flex: none; margin-inline-start: auto; }
</style>
