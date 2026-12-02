<template>

  <DodoInputToggle :lines="props.toggle ? 'none' : props.lines" :model-value="props.toggle"
    @pointerdown="onTogglePointerDown" @update:model-value="onToggleChange">
    {{ props.toggleLabel }}
  </DodoInputToggle>

  <IonItem v-if="props.toggle" :lines="props.lines">
    <DodoInputText
      ref="textInput"
      :model-value="props.text"
      :label="props.textLabel ? '↳ ' + props.textLabel : '↳ '"
      :placeholder="props.textPlaceholder"
      :ime-dictionary="imeDictionary" :proofreading="proofreading"
      :assist-context-id="assistContextId"
      @update:model-value="onTextChange"
      @leaved-empty="handleEmpty"
    />
  </IonItem>

</template>

<script setup lang="ts">

import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import type { ImeDictionary } from '@/services/text-assist'

// ############################################################################

const props = withDefaults(defineProps<{
  toggleLabel: string
  toggle: boolean
  textLabel?: string
  textPlaceholder?: string
  text: string
  lines?: 'full' | 'inset' | 'none',
  proofreading?: boolean
    imeDictionary?: ImeDictionary,
  assistContextId?: string,
}>(), {
  proofreading: undefined,
  textLabel: '',
  textPlaceholder: '',
  lines: 'full',
})

const emit = defineEmits<{
  (e: 'update:toggle', value: boolean): void
  (e: 'update:text', value: string): void
}>()

// ############################################################################

const textInput = ref<any | null>(null)
defineExpose({
  async focus() {
    await nextTick()
    textInput.value?.setFocus?.()
  },
})
let focusTimeout: ReturnType<typeof setTimeout> | null = null
const toggleChanging = ref(false)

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

const onTextChange = (value: string | null | undefined) => {
  emit('update:text', value ?? '')
}

const onTogglePointerDown = () => {
  toggleChanging.value = true
  setTimeout(() => toggleChanging.value = false, 200)
}

const handleEmpty = () => {
  if (toggleChanging.value) { return }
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
      textInput.value?.setFocus?.()
    }, 300)
  }
)

// ############################################################################

onBeforeUnmount(() => {
  clearFocusTimeout()
})

</script>
