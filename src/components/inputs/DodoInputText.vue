<template>
  <div class="dd-input-text-wrap" :class="{ 'has-proofreading': hasProofreadingTools }">
  <IonInput class="dd-input-text"
    ref="inputRef"
    v-model="inputValue"
    :label="label"
    :placeholder="placeholder ?? 'Text eingeben ...'"
    :inputmode="inputmode"
    :style="inputStyle"
    :autocomplete="proof.suppressNative.value ? 'off' : undefined"
    :autocorrect="proof.suppressNative.value ? 'off' : 'on'"
    :autocapitalize="proof.suppressNative.value ? 'off' : 'sentences'"
    :spellcheck="!proof.suppressNative.value"
    @ionBlur="handleBlur">
  </IonInput>
  <DodoProofreading :input="nativeInput" :issues="proof.issues.value" :active="proof.active.value" :status="proof.status.status"
    @replace="(issue, replacement) => proof.session.replace(issue, replacement)" @ignore="issue => proof.session.ignore(issue)" @add-word="proof.addWord" @retry="proof.retry" />
  </div>
</template>

<script setup lang="ts">

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { gainFocus } from '@/utils/input'
import { useProofreadingInput } from '@/services/proofreading/useProofreadingInput'
import DodoProofreading from './DodoProofreading.vue'
import { useTextSuggestionScope } from '@/services/text-assist/text-suggestions'

import { textAssistService } from '@/services/text-assist'
import { sameInputSnapshot, snapshotBeforeInput, undoAfterBackwardDeletion } from '@/services/text-assist/input-events'
import type { ImeDictionary, ImeMode } from '@/services/text-assist'
import type { TextInputSnapshot } from '@/services/text-assist'
import type { TextMutation } from '@/services/text-assist'
import type { TextSuggestion } from '@/services/text-assist'

// ############################################################################

const props = withDefaults(defineProps<{
  modelValue: string,
  label?: string,
  placeholder?: string,
  labelColor?: string,
  inputmode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'search' | 'email' | 'url',
  proofreading?: boolean,
  imeDictionary?: ImeDictionary,
  imeMode?: ImeMode,
  assistContextId?: string,
  suggestionSymbols?: readonly string[],
}>(), { proofreading: undefined, suggestionSymbols: () => [] })

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void,
  (e: 'leaved-empty'): void,
}>()

// ############################################################################

const inputRef = ref<any | null>(null)
const nativeInput = ref<HTMLInputElement | null>(null)
const isTextAssistReady = ref(props.imeDictionary === undefined && props.imeMode !== 'locations')
const isTextAssistAvailable = ref(true)
const isComposing = ref(false)
const isApplyingAssistMutation = ref(false)
const pendingBeforeInput = ref<TextInputSnapshot | null>(null)
let lastInputSnapshot: TextInputSnapshot | null = null
const compositionBefore = ref<TextInputSnapshot | null>(null)
const assistSessionId = `dodo-input-${Date.now()}-${Math.random().toString(36).slice(2)}`
const suggestionOwner = Symbol(assistSessionId)
const suggestionScope = useTextSuggestionScope()
let assistRevision = 0
let assistInputsInFlight = 0
let componentUnmounted = false
let textAssistInitialization: Promise<void> | null = null

const imeEnabled = computed(() => props.imeDictionary !== undefined || props.imeMode === 'locations'
  || props.suggestionSymbols.length > 0)
const imeOperational = computed(() => imeEnabled.value && isTextAssistAvailable.value)
const imeConfigurationSignature = computed(() => !imeEnabled.value
  ? null
  : JSON.stringify([props.imeMode ?? 'default', props.imeDictionary, props.suggestionSymbols]))

const inputValue = computed({
  get: () => props.modelValue,
  set: (value: string | null | undefined) => {
    emit('update:modelValue', value ?? '')
  },
})

const initializeTextAssist = () => {
  if (textAssistInitialization) return textAssistInitialization

  isTextAssistReady.value = false
  textAssistInitialization = textAssistService.initialize()
    .catch((error) => {
      isTextAssistAvailable.value = false
      console.warn('Could not initialize single-line text assistance', error)
    })
    .finally(() => {
      isTextAssistReady.value = true
    })
  return textAssistInitialization
}

// ############################################################################

const resolvedLabelColor = computed(() => {
  if (!props.labelColor || props.labelColor.trim().length === 0) {
    return undefined
  }

  const color = props.labelColor.trim()
  if (color.startsWith('#') || color.startsWith('rgb') || color.startsWith('hsl') || color.startsWith('var(')) {
    return color
  }

  return `var(--ion-color-${color})`
})

const inputStyle = computed(() => {
  if (!resolvedLabelColor.value) {
    return undefined
  }
  return {
    '--dd-label-color': resolvedLabelColor.value,
  }
})

// ############################################################################

const currentValue = (): string => nativeInput.value?.value ?? props.modelValue ?? ''

const handleBlur = () => {

  const draft = currentValue()
  const value = draft.trim()
  if (value === '') { emit('leaved-empty') }

  if (draft !== value) {
    emit('update:modelValue', value)
  }

}

const snapshotInput = (): TextInputSnapshot => {
  const input = nativeInput.value
  const text = input?.value ?? props.modelValue ?? ''
  return {
    text,
    selectionStart: input?.selectionStart ?? text.length,
    selectionEnd: input?.selectionEnd ?? text.length,
    isComposing: isComposing.value,
  }
}

const proofreadingEnabled = computed(() => (props.proofreading ?? imeEnabled.value)
  && props.imeMode !== 'locations' && !props.imeDictionary?.autocorrect?.includes('phone')
  && !['tel', 'numeric', 'decimal', 'email', 'url'].includes(props.inputmode ?? 'text'))
const proof = useProofreadingInput({
  id: assistSessionId, enabled: proofreadingEnabled, input: nativeInput, text: computed(() => props.modelValue),
  snapshot: snapshotInput, words: computed(() => props.imeDictionary?.words ?? []),
  apply: snapshot => {
    const input = nativeInput.value
    if (!input) return
    assistRevision++
    isApplyingAssistMutation.value = true
    input.value = snapshot.text
    inputRef.value.$el.value = snapshot.text
    input.setSelectionRange(snapshot.selectionStart, snapshot.selectionEnd)
    lastInputSnapshot = snapshot
    pendingBeforeInput.value = null
    emit('update:modelValue', snapshot.text)
    void nextTick(() => { isApplyingAssistMutation.value = false })
  },
})
const hasProofreadingTools = computed(() => proof.active.value && proof.status.status !== 'loading'
  && (proof.status.status === 'error' || proof.issues.value.length > 0))
const textAssistLoading = computed(() => (imeOperational.value && !isTextAssistReady.value)
  || (proof.active.value && proof.status.status === 'loading'))

const checkInput = (before: TextInputSnapshot, event: InputEvent, allowAutomaticCorrection = true) => proof.changed({
  sessionId: assistSessionId, contextId: props.assistContextId ?? 'single-line', before,
  after: snapshotInput(), inputType: event.inputType || 'insertText', data: event.data,
}, allowAutomaticCorrection)

const updateTextSuggestions = (suggestions: TextSuggestion[]) => {
  const snapshot = snapshotInput()
  const symbols: TextSuggestion[] = imeOperational.value && !snapshot.isComposing && props.imeMode !== 'locations'
    ? [...new Set(props.suggestionSymbols)].filter(Boolean).map(symbol => ({
      id: `symbol:${symbol}`,
      label: symbol,
      replacement: symbol,
      type: 'symbol',
      score: 0,
      start: snapshot.selectionStart,
      end: snapshot.selectionEnd,
    }))
    : []
  suggestionScope?.update(suggestionOwner, [...symbols, ...suggestions])
}

const applyAssistMutation = async (mutation: TextMutation, sourceText: string) => {
  const input = nativeInput.value
  if (!input || input.value !== sourceText) return

  const updated = sourceText.slice(0, mutation.start) + mutation.replacement + sourceText.slice(mutation.end)
  isApplyingAssistMutation.value = true
  input.value = updated
  inputRef.value.$el.value = updated
  input.setSelectionRange(mutation.cursor, mutation.cursor)
  lastInputSnapshot = snapshotInput()
  emit('update:modelValue', updated)

  await nextTick()
  if (nativeInput.value?.value === updated) {
    nativeInput.value.setSelectionRange(mutation.cursor, mutation.cursor)
  }
  setTimeout(() => { isApplyingAssistMutation.value = false }, 0)
}

const processAssistInput = async (before: TextInputSnapshot, event: InputEvent, after: TextInputSnapshot) => {
  const revision = ++assistRevision
  const allowAutomaticCorrection = proof.active.value && proof.status.status === 'ready'
  assistInputsInFlight += 1
  try {
    await initializeTextAssist()
    if (!imeOperational.value || revision !== assistRevision) return

    const update = await textAssistService.processInput({
      sessionId: assistSessionId,
      contextId: props.assistContextId ?? 'single-line',
      before,
      after,
      inputType: event.inputType || 'insertText',
      data: event.data,
    }, props.imeDictionary, props.imeMode, {
      isCurrent: () => revision === assistRevision && imeOperational.value,
      onMutation: (mutation) => {
        if (revision === assistRevision) void applyAssistMutation(mutation, after.text)
      },
    })
    if (revision !== assistRevision) return
    updateTextSuggestions(update.suggestions)
    checkInput(before, event, allowAutomaticCorrection)
  }
  finally {
    assistInputsInFlight -= 1
  }
}

const refreshTextSuggestions = async () => {
  const revision = ++assistRevision
  await initializeTextAssist()
  if (revision !== assistRevision) return
  if (!imeOperational.value || isComposing.value) {
    updateTextSuggestions([])
    return
  }

  const suggestions = await textAssistService.getSuggestions(
    assistSessionId,
    props.assistContextId ?? 'single-line',
    snapshotInput(),
    props.imeMode,
  )
  if (revision === assistRevision) updateTextSuggestions(suggestions)
}

const applyTextSuggestion = async (suggestion: TextSuggestion) => {
  if (suggestion.type === 'symbol' && !props.suggestionSymbols.includes(suggestion.replacement)) return
  const snapshot = snapshotInput()
  const mutation = textAssistService.applySuggestion(
    assistSessionId,
    props.assistContextId ?? 'single-line',
    snapshot,
    suggestion,
    props.imeMode,
  )
  assistRevision += 1
  if (mutation) await applyAssistMutation(mutation, snapshot.text)
  if (mutation && suggestion.type === 'symbol') nativeInput.value?.focus({ preventScroll: true })
  await refreshTextSuggestions()
}

const handleBeforeInput = (event: InputEvent) => {
  if (event.defaultPrevented) return
  if (!imeOperational.value && !proofreadingEnabled.value) return

  const current = snapshotInput()
  const before = snapshotBeforeInput(current, lastInputSnapshot, event.inputType)
  pendingBeforeInput.value = before
  // Eine native IME-Auswahl wird nach dem Löschen geprüft, ohne den Löschvorgang abzubrechen.
  if (current.selectionStart !== current.selectionEnd) return
  if (event.isComposing || isComposing.value || event.inputType !== 'deleteContentBackward' || !event.cancelable) return

  if (proof.session.undo(true, before)) { event.preventDefault(); pendingBeforeInput.value = null; return }

  const mutation = textAssistService.handleBackspace(assistSessionId, before)
  if (!mutation) return

  event.preventDefault()
  pendingBeforeInput.value = null
  assistRevision += 1
  void applyAssistMutation(mutation, before.text).then(refreshTextSuggestions)
}

const handleInput = (event: Event) => {
  if (!imeOperational.value && !proofreadingEnabled.value) return

  const inputEvent = event as InputEvent
  const after = snapshotInput()
  const before = pendingBeforeInput.value ?? lastInputSnapshot ?? after
  pendingBeforeInput.value = null
  lastInputSnapshot = after
  if (inputEvent.isComposing || isComposing.value) return
  if (proof.session.undoAfterDeletion(before, after, inputEvent.inputType)) return
  proof.session.observe(after.text)
  const mutation = undoAfterBackwardDeletion(before, after, inputEvent.inputType, snapshot =>
    textAssistService.handleBackspace(assistSessionId, snapshot))
  if (mutation) {
    assistRevision += 1
    void applyAssistMutation(mutation, after.text).then(refreshTextSuggestions)
    return
  }
  if (imeOperational.value) void processAssistInput(before, inputEvent, after)
  else checkInput(before, inputEvent)
}

const handleFocus = () => {
  if (!imeOperational.value && !proofreadingEnabled.value) return
  lastInputSnapshot = snapshotInput()
  suggestionScope?.activate(suggestionOwner, (suggestion) => { void applyTextSuggestion(suggestion) }, textAssistLoading)
  if (!imeOperational.value) return
  updateTextSuggestions([])
  void refreshTextSuggestions()
}

const handleNativeBlur = () => {
  if (props.imeMode === 'locations' && imeOperational.value && isTextAssistReady.value) {
    const snapshot = snapshotInput()
    const mutation = textAssistService.completeLocationOnBlur(
      assistSessionId, props.assistContextId ?? 'single-line', snapshot,
    )
    // Commit synchronously before a following button click can save the form.
    if (mutation) void applyAssistMutation(mutation, snapshot.text)
  }
  lastInputSnapshot = null
  assistRevision += 1
  pendingBeforeInput.value = null
  compositionBefore.value = null
  isComposing.value = false
  textAssistService.invalidateSession(assistSessionId, snapshotInput())
  suggestionScope?.clear(suggestionOwner)
}

const handleCompositionStart = () => {
  if (!imeOperational.value && !proofreadingEnabled.value) return
  compositionBefore.value = snapshotInput()
  isComposing.value = true
  pendingBeforeInput.value = null
  assistRevision += 1
  textAssistService.invalidateSession(assistSessionId, compositionBefore.value, true)
  updateTextSuggestions([])
}

const handleCompositionEnd = (event: CompositionEvent) => {
  if (!imeOperational.value && !proofreadingEnabled.value) return
  isComposing.value = false
  const before = compositionBefore.value ?? snapshotInput()
  compositionBefore.value = null
  const after = snapshotInput()
  lastInputSnapshot = after
  const inputEvent = { inputType: 'insertCompositionText', data: event.data } as InputEvent
  if (imeOperational.value) void processAssistInput(before, inputEvent, after)
  else checkInput(before, inputEvent)
}

const handleSelectionInteraction = (event: Event) => {
  if (!imeOperational.value || isApplyingAssistMutation.value || isComposing.value) return
  if (event instanceof KeyboardEvent
    && !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  if (assistInputsInFlight > 0) return
  const snapshot = snapshotInput()
  proof.session.selectionChanged(snapshot)
  if (sameInputSnapshot(lastInputSnapshot, snapshot)) return
  lastInputSnapshot = snapshot
  assistRevision += 1
  textAssistService.invalidateSession(assistSessionId, snapshot)
  void refreshTextSuggestions()
}

const addNativeInputListeners = (input: HTMLInputElement) => {
  input.addEventListener('beforeinput', handleBeforeInput)
  input.addEventListener('input', handleInput)
  input.addEventListener('focus', handleFocus)
  input.addEventListener('blur', handleNativeBlur)
  input.addEventListener('compositionstart', handleCompositionStart)
  input.addEventListener('compositionend', handleCompositionEnd)
  input.addEventListener('click', handleSelectionInteraction)
  input.addEventListener('select', handleSelectionInteraction)
  input.addEventListener('keyup', handleSelectionInteraction)
}

const removeNativeInputListeners = (input: HTMLInputElement) => {
  input.removeEventListener('beforeinput', handleBeforeInput)
  input.removeEventListener('input', handleInput)
  input.removeEventListener('focus', handleFocus)
  input.removeEventListener('blur', handleNativeBlur)
  input.removeEventListener('compositionstart', handleCompositionStart)
  input.removeEventListener('compositionend', handleCompositionEnd)
  input.removeEventListener('click', handleSelectionInteraction)
  input.removeEventListener('select', handleSelectionInteraction)
  input.removeEventListener('keyup', handleSelectionInteraction)
}

watch(
  imeConfigurationSignature,
  (signature) => {
    const revision = ++assistRevision
    textAssistService.releaseSession(assistSessionId, snapshotInput())
    pendingBeforeInput.value = null
    suggestionScope?.clear(suggestionOwner)
    if (signature !== null) {
      void initializeTextAssist().then(() => {
        if (!componentUnmounted && revision === assistRevision && nativeInput.value === document.activeElement) handleFocus()
      })
      return
    }
    isTextAssistReady.value = true
    suggestionScope?.clear(suggestionOwner)
    },
  { immediate: true },
)

onMounted(async () => {
  const ionInput = inputRef.value?.$el as HTMLIonInputElement | undefined
  if (!ionInput?.getInputElement) return
  const input = await ionInput.getInputElement()
  if (componentUnmounted) return
  nativeInput.value = input
  addNativeInputListeners(input)
})

onBeforeUnmount(() => {
  componentUnmounted = true
  assistRevision += 1
  if (nativeInput.value) removeNativeInputListeners(nativeInput.value)
  textAssistService.releaseSession(assistSessionId, snapshotInput())
  suggestionScope?.clear(suggestionOwner)
})

const setFocus = async () => { gainFocus(inputRef) }

// ############################################################################

defineExpose({
  setFocus,
})

</script>

<style>
.dd-input-text-wrap { position: relative; flex: 1; min-width: 0; width: 100%; }
.dd-input-text-wrap.has-proofreading { padding-bottom: 20px; }

ion-input.dd-input-text .native-input {
  text-align: right !important;
}

ion-input.dd-input-text .label-text-wrapper {
  color: var(--dd-label-color, inherit);
}

</style>
