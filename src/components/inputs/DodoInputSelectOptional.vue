<template>

  <DodoInputToggle :lines="props.toggle ? 'none' : props.lines" :model-value="props.toggle"
    @update:model-value="onToggleChange">
    {{ props.toggleLabel }}
  </DodoInputToggle>

  <IonItem v-if="props.toggle" :lines="props.lines">

    <DodoInputSelect
      ref="textSelect"
      :label="props.textLabel ? '↳ ' + props.textLabel : '↳ '" :model-value="props.text"
      :empty-label="props.emptyLabel"
      :options="props.options"
      :allow-custom="props.allowCustom" :custom-label="props.customLabel" :custom-placeholder="props.customPlaceholder"
      :ime-dictionary="props.imeDictionary" :proofreading="proofreading"
      :assist-context-id="props.assistContextId"
      @update:model-value="onTextChange"
      @leaved-empty="handleEmpty">
    </DodoInputSelect>

  </IonItem>
</template>

<script setup lang="ts">

import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import DodoInputSelect, { OptionInput, SelectValue } from './DodoInputSelect.vue'
import type { ImeDictionary } from '@/services/text-assist'

// ############################################################################

const props = withDefaults(defineProps<{

  toggleLabel: string
  toggle: boolean

  textLabel?: string
  text: string

  emptyLabel?: string
  options: OptionInput[]
  allowCustom?: boolean
  customLabel?: string
  customPlaceholder?: string

  proofreading?: boolean
    imeDictionary?: ImeDictionary
  assistContextId?: string
  lines?: 'full' | 'inset' | 'none'

}>(), {
  proofreading: undefined,
  textLabel: '',
  lines: 'full',
})

const emit = defineEmits<{
  (e: 'update:toggle', value: boolean): void
  (e: 'update:text', value: SelectValue): void
}>()

// ############################################################################

const textSelect = ref<InstanceType<typeof DodoInputSelect> | null>(null)

// ############################################################################

let focusTimeout: ReturnType<typeof setTimeout> | null = null
const clearFocusTimeout = () => {
  if (focusTimeout) {
    clearTimeout(focusTimeout)
    focusTimeout = null
  }
}

// ############################################################################

const onToggleChange = (value: boolean | null | undefined) => {
  emit('update:toggle', !!value)
}

const onTextChange = (value: SelectValue) => {
  emit('update:text', value ?? '')
}

const handleEmpty = () => {
  emit('update:toggle', false)
}

// ############################################################################

watch(
  () => props.toggle,
  async (enabled) => {
    clearFocusTimeout()

    if (!enabled) return

    await nextTick()

    focusTimeout = setTimeout(() => {
      textSelect.value?.$el.click?.()
    }, 300)
  }
)

// ############################################################################

onBeforeUnmount(() => {
  clearFocusTimeout()
})

</script>
