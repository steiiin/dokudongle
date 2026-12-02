<template>
  <div class="dd-input-textarea">

    <div v-if="!isCombinedEmpty" class="dd-input-preview">
      <div class="preview">{{ previewText }}</div>
    </div>

    <IonButton
      :color="triggerColor"
      :fill="triggerFill"
      expand="block"
      size="default"
      :disabled="modelValue.isEnhancing"
      :class="{ inheritStyle }"
      @click="openModal"
    >
      <IonIcon v-if="isMissingField" slot="start" :src="alertCircle" />
      {{ title }} {{ triggerActionLabel }}
    </IonButton>

    <IonModal
      :is-open="isModalOpen"
      class="dd-input-modal"
      :class="{ 'is-enhancing': modelValue.isEnhancing }"
      @did-present="handleModalDidPresent"
      @will-dismiss="closeModal"
    >
      <IonHeader>
        <IonToolbar class="dd-modal-header-toolbar">
          <IonButtons slot="start">
            <IonButton :disabled="modelValue.isEnhancing" @click="closeModal" aria-label="Zurück" title="Zurück">
              <IonIcon slot="icon-only" :icon="chevronBackOutline" aria-hidden="true" />
            </IonButton>
          </IonButtons>
          <IonTitle>{{ title }}</IonTitle>
          <IonButtons slot="end">
            <IonButton v-if="$slots.default && !isHelpExpanded" class="dd-modal-help-toggle"
              aria-label="Hinweise anzeigen" title="Hinweise anzeigen"
              :aria-expanded="false" :aria-controls="helpId"
              @pointerdown.prevent @click="toggleHelp">
              <IonIcon :src="helpCircleOutline" slot="icon-only" aria-hidden="true" />
            </IonButton>
          </IonButtons>
        </IonToolbar>
        <IonProgressBar v-if="modelValue.isEnhancing" type="indeterminate" />
      </IonHeader>
      <IonContent class="dd-modal-content ion-padding" :scroll-y="false">
        <DodoHint v-if="$slots.default" v-show="isHelpExpanded" class="dd-modal-help">
          <div :id="helpId" class="dd-modal-hint">
            <slot />
          </div>
          <button v-if="isHelpExpanded" type="button" class="dd-modal-help-toggle dd-modal-help-collapse"
            :class="{ 'dd-ripple-surface ion-activatable': rippleEnabled }"
            aria-label="Hinweise einklappen" title="Hinweise einklappen"
            :aria-expanded="true" :aria-controls="helpId"
            @pointerdown.prevent @click="toggleHelp">
            <IonIcon :src="caretUpCircleOutline" aria-hidden="true" />
            <IonRippleEffect v-if="rippleEnabled" aria-hidden="true" />
          </button>
        </DodoHint>
        <div class="dd-modal-data" :class="{ 'has-blocks': blocks?.length }">
          <DodoTextAreaBlocks v-if="blocks?.length" class="dd-modal-blocks" :blocks="blocks"
            @activation-change="(id, active) => emit('activation-change', id, active)" />
          <div class="dd-modal-textarea-wrap">
            <div
              ref="textareaMirror"
              class="dd-modal-textarea-mirror"
              aria-hidden="true"
            ><span>{{ draft.slice(0, activeWordRange?.start ?? 0) }}</span><span class="dd-active-word">{{ activeWordRange?.word ?? '' }}</span><span>{{ draft.slice(activeWordRange?.end ?? 0) }}</span>{{ '\u200b' }}</div>
            <textarea
              ref="inputTextarea"
              v-model="draft"
              class="dd-modal-textarea"
              :placeholder="placeholder"
              :disabled="modelValue.isEnhancing"
              rows="1"
              autocomplete="off"
              :autocorrect="proof.suppressNative.value ? 'off' : 'on'"
              :autocapitalize="proof.suppressNative.value ? 'off' : 'sentences'"
              :spellcheck="!proof.suppressNative.value"
              @focus="handleFocus"
              @blur="handleBlur"
              @input="handleInput"
              @beforeinput="handleBeforeInput"
              @compositionstart="handleCompositionStart"
              @compositionend="handleCompositionEnd"
              @click="handleSelectionInteraction"
              @select="handleSelectionInteraction"
              @keyup="handleSelectionInteraction"
              @scroll="syncTextareaMirror"
            />
            <DodoProofreading :input="inputTextarea" :issues="proof.issues.value" :active="proof.active.value" :status="proof.status.status"
              @replace="(issue, replacement) => proof.session.replace(issue, replacement)" @ignore="issue => proof.session.ignore(issue)" @add-word="proof.addWord" @retry="proof.retry" />
          </div>

        </div>
      </IonContent>
      <IonFooter :class="{ 'ion-no-border': templateNodes.length && !modelValue.isEnhancing }">
        <IonToolbar v-if="resolvedQuickies.length>0" :class="{ 'dd-quickies-before-actions': !modelValue.isEnhancing }">
          <IonButton v-for="quickie in resolvedQuickies"
            :key="quickie.key" fill="clear"
            @click="openQuickie(quickie)">
            {{ quickie.label }}
          </IonButton>
        </IonToolbar>
        <div v-if="!modelValue.isEnhancing" class="dd-modal-actions" :class="{ 'has-templates': templateNodes.length }">
          <IonToolbar class="dd-modal-toolbar">
            <IonButtons slot="start">
              <IonButton @click="undo" :disabled="!modelValue.canUndo">
                <IonIcon :src="arrowUndo" slot="icon-only"></IonIcon>
              </IonButton>
              <IonButton @click="redo" :disabled="!modelValue.canRedo">
                <IonIcon :src="arrowRedo" slot="icon-only"></IonIcon>
              </IonButton>
            </IonButtons>
            <IonButtons slot="end">
              <IonButton
                :aria-label="selectedDictionaryText ? 'Auswahl zum Wörterbuch hinzufügen' : 'Eigenes Wörterbuch'"
                :title="selectedDictionaryText ? 'Auswahl zum Wörterbuch hinzufügen' : 'Eigenes Wörterbuch'"
                :disabled="isDictionaryBusy || isComposing || !isTextAssistReady || !isTextAssistAvailable"
                @pointerdown.prevent
                @click="handleDictionaryAction"
              >
                <span v-if="selectedDictionaryText" slot="icon-only" class="dd-dictionary-add-icon" aria-hidden="true">
                  <IonIcon :src="bookOutline" />
                  <IonIcon :src="add" class="dd-dictionary-add-plus" />
                </span>
                <IonIcon v-else :src="bookOutline" slot="icon-only" aria-hidden="true" />
              </IonButton>
              <IonButton @click="deleteText" v-if="!modelValue.isEmpty">
                <IonIcon :src="trashBin" color="danger" slot="icon-only"></IonIcon>
              </IonButton>
            </IonButtons>
          </IonToolbar>
          <div v-if="templateNodes.length" class="dd-template-trigger-wrap">
            <IonButton class="dd-template-trigger" color="primary" fill="solid"
              aria-label="Vorlagen" title="Vorlagen"
              :disabled="!canOpenTemplates" aria-haspopup="menu" :aria-expanded="isTemplateOpen"
              @pointerdown.prevent="templatePointerActivation = true" @mousedown.prevent @click="openTemplates">
              <IonIcon :icon="extensionPuzzleOutline" slot="icon-only" aria-hidden="true" />
            </IonButton>
          </div>
        </div>
        <DodoTextSuggestionHost />
      </IonFooter>
      <DodoTemplatePopover :is-open="isTemplateOpen" :anchor-event="templateAnchorEvent"
        :nodes="templateNodes" :keyboard-navigation="templateKeyboardNavigation"
        @close="closeTemplates" @select="insertTemplate" @retain-editor-focus="retainTemplateEditorFocus" />
    </IonModal>

    <component v-if="activeQuickieComponent"
      :is="activeQuickieComponent"
      :is-open="isQuickieModalOpen"
      :quickie="activeQuickie"
      @cancel="closeQuickieDialog"
      @accept="acceptQuickieDialog"
    />

    <DodoUserDictionaryModal
      :is-open="isDictionaryOpen"
      :entries="dictionaryEntries"
      :busy="isDictionaryBusy"
      :error="dictionaryError"
      @close="closeDictionary"
      @add="addDictionaryWord"
      @remove="removeDictionaryWord"
    />

  </div>
</template>

<script setup lang="ts">
import DodoHint from '@/components/ui/DodoHint.vue'
import DodoTextAreaBlocks from '@/components/protocol/DodoTextAreaBlocks.vue'
import { composeTextAreaText, type RenderedTextAreaBlock } from '@/types/blocks/text-area-block'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useSlots, watch } from 'vue'
import { chevronBackOutline, add, alertCircle, arrowRedo, arrowUndo, bookOutline, caretUpCircleOutline, helpCircleOutline, trashBin, extensionPuzzleOutline } from 'ionicons/icons'
import { alertController } from '@ionic/core'
import { IonRippleEffect, toastController } from '@ionic/vue'
import { isMaterialMode } from '@/utils/ripple'

import DodoTextSuggestionHost from '@/components/text-assist/DodoTextSuggestionHost.vue'
import { useTemplateSettingsStore } from '@/store/template-settings'
import DodoTemplatePopover from '@/components/text-assist/DodoTemplatePopover.vue'
import { templateInsertion, visibleTemplates, type TemplateContextId, type TextTemplate } from '@/services/text-assist/templates'
import { DATA_Quickies, type Quickie } from '@/data/quickies'
import { useProofreadingInput } from '@/services/proofreading/useProofreadingInput'
import DodoProofreading from './DodoProofreading.vue'
import { provideTextSuggestionScope } from '@/services/text-assist/text-suggestions'
import { EnhanceableText } from '@/types/protocol/input'
import { textAssistService, type TextInputSnapshot, type TextMutation, type TextSuggestion, type UserDictionaryEntry } from '@/services/text-assist'
import { isCompletionDelimiter, isDictionaryEntry, wordAroundCursor } from '@/services/text-assist/text'
import { sameInputSnapshot, snapshotBeforeInput, undoAfterBackwardDeletion } from '@/services/text-assist/input-events'

const rippleEnabled = isMaterialMode()

// ############################################################################

const props = defineProps<{
  modelValue: EnhanceableText
  title: string
  placeholder?: string
  mandatory?: boolean
  inheritStyle?: boolean
  quickieKeys?: string[]
  blocks?: readonly RenderedTextAreaBlock[]
  assistContextId: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: EnhanceableText): void
  (e: 'activation-change', id: string, active: boolean): void
}>()

// ############################################################################

const isModalOpen = ref(false)
const draft = ref('')
const isEditing = ref(false)
const isTextAssistReady = ref(false)
const isTextAssistAvailable = ref(true)

const textAssistInitialization = textAssistService.initialize()
  .catch((error) => {
    isTextAssistAvailable.value = false
    console.warn('Could not initialize text assistance', error)
  })
  .finally(() => {
    isTextAssistReady.value = true
  })

// ############################################################################

let typingSnapshotTimeout: ReturnType<typeof setTimeout> | null = null

// ############################################################################

const lastCursorStart = ref(0)
const lastCursorEnd = ref(0)
const pendingCursorPosition = ref<number|null>(null)
const inputTextarea = ref<HTMLTextAreaElement | null>(null)
const textareaMirror = ref<HTMLDivElement | null>(null)
const slots = useSlots()
const helpId = `textarea-help-${useId()}`
const isHelpExpanded = ref(true)
let canAutoCollapseHelp = true
let isModalPresented = false
let textareaResizeObserver: ResizeObserver | null = null
let textareaResizeFrame: number | null = null
let focusTimeout: ReturnType<typeof setTimeout> | null = null
const textSuggestions = ref<TextSuggestion[]>([])
const isComposing = ref(false)
const pendingBeforeInput = ref<TextInputSnapshot | null>(null)
let lastInputSnapshot: TextInputSnapshot | null = null
const compositionBefore = ref<TextInputSnapshot | null>(null)
const isApplyingAssistMutation = ref(false)
let assistRevision = 0
let assistInputsInFlight = 0
const assistSessionId = `dodo-textarea-${Date.now()}-${Math.random().toString(36).slice(2)}`
const suggestionOwner = Symbol(assistSessionId)
const suggestionScope = provideTextSuggestionScope()
const templateSettings = useTemplateSettingsStore()
const templateNodes = computed(() => visibleTemplates(templateSettings.config.fields[props.assistContextId as TemplateContextId] ?? []))
const isTemplateOpen = ref(false)
const templateAnchorEvent = ref<Event>()
const templateKeyboardNavigation = ref(false)
let templatePointerActivation = false
let templateSnapshot: TextInputSnapshot | null = null
const canOpenTemplates = computed(() => isTextAssistReady.value && isTextAssistAvailable.value
  && !isComposing.value && !isApplyingAssistMutation.value && !props.modelValue.isEnhancing
  && !isDictionaryOpen.value && !isQuickieModalOpen.value)

const isDictionaryOpen = ref(false)
const isDictionaryBusy = ref(false)
const dictionaryError = ref('')
const dictionaryEntries = ref<UserDictionaryEntry[]>([])
const selectedDictionaryText = computed(() => {
  if (!isModalOpen.value || isDictionaryOpen.value || isQuickieModalOpen.value) return ''
  const selection = draft.value.slice(lastCursorStart.value, lastCursorEnd.value)
  return isDictionaryEntry(selection) ? selection : ''
})

// ############################################################################

const isQuickieModalOpen = ref(false)
const activeQuickie = ref<Quickie | null>(null)

// ############################################################################

const previewText = computed(() => composeTextAreaText(props.modelValue.value, props.blocks ?? []))
const isCombinedEmpty = computed(() => !previewText.value)
const isMissingField = computed(() => props.mandatory && isCombinedEmpty.value)
const triggerActionLabel = computed(() => isCombinedEmpty.value ? (props.mandatory ? 'fehlt' : 'hinzufügen') : 'bearbeiten')
const triggerColor = computed(() => {
  if (isMissingField.value) return 'danger'
  return props.inheritStyle ? 'dark' : 'light'
})
const triggerFill = computed(() => props.inheritStyle ? 'clear' : 'solid')

const activeWordRange = computed(() => {
  if (!isEditing.value || isComposing.value || lastCursorStart.value !== lastCursorEnd.value) return null
  const previousCharacter = Array.from(draft.value.slice(0, lastCursorStart.value)).at(-1) ?? ''
  if (isCompletionDelimiter(previousCharacter)) return null
  return wordAroundCursor(draft.value, lastCursorStart.value)
})

const resolvedQuickies = computed(() => {
  if (!props.quickieKeys || props.quickieKeys.length === 0) { return [] }
  return props.quickieKeys
    .map((quickieKey) => DATA_Quickies[quickieKey.toLowerCase().trim()])
    .filter((quickie): quickie is Quickie => Boolean(quickie))
    .filter((quickie) => quickie.isAvailable(draft.value))
})

watch(textSuggestions, (suggestions) => {
  suggestionScope.update(suggestionOwner, suggestions)
})

const cloneModelValue = (): EnhanceableText => props.modelValue.clone()
const emitUpdated = (updated: EnhanceableText) => emit('update:modelValue', updated)

watch(
  () => props.modelValue.value,
  (newValue) => {
    if (!isEditing.value && !isModalOpen.value) {
      draft.value = newValue
    }
  }
)

const openModal = () => {
  lastCursorStart.value = 0
  lastCursorEnd.value = 0
  isHelpExpanded.value = true
  canAutoCollapseHelp = true
  draft.value = props.modelValue.value
  isModalOpen.value = true
}

const handleModalDidPresent = async () => {
  isModalPresented = true
  textareaResizeObserver?.disconnect()
  textareaResizeObserver = new ResizeObserver(() => {
    // Das Einklappen der Hilfe ändert die Größe des beobachteten Editors; daher die Verarbeitung aufschieben.
    if (textareaResizeFrame !== null) return
    textareaResizeFrame = requestAnimationFrame(() => {
      textareaResizeFrame = null
      void updateTextareaLayout(true)
    })
  })
  if (inputTextarea.value) textareaResizeObserver.observe(inputTextarea.value)
  await updateTextareaLayout()
  if (isModalPresented) focusTextarea()
}

const closeModal = () => {
  isTemplateOpen.value = false
  templateSnapshot = null
  textAssistService.cancelLocationFollowUp(assistSessionId)
  assistRevision += 1
  stopObservingTextarea()
  saveDraft()
  textAssistService.invalidateSession(assistSessionId, snapshotTextarea())
  textSuggestions.value = []
  suggestionScope.clear(suggestionOwner)
  void textAssistService.flush()
  isModalOpen.value = false
  lastCursorStart.value = 0
  lastCursorEnd.value = 0
  isComposing.value = false
}


//#region Textarea

const syncTextareaMirror = () => {
  const textarea = inputTextarea.value
  const mirror = textareaMirror.value
  if (!textarea || !mirror) return
  // clientWidth schließt die native Bildlaufleiste aus, sodass die Zeilenumbrüche identisch bleiben.
  mirror.style.width = `${textarea.clientWidth}px`
  mirror.scrollTop = textarea.scrollTop
  mirror.scrollLeft = textarea.scrollLeft
}

const keepCaretVisible = () => {
  const textarea = inputTextarea.value
  const mirror = textareaMirror.value
  if (!textarea || !mirror || document.activeElement !== textarea || !textarea.clientHeight) return

  // Messen, ohne die sichtbare Überlagerung zu verändern oder ein übergeordnetes Element zu scrollen.
  const measurement = mirror.cloneNode(false) as HTMLDivElement
  measurement.style.visibility = 'hidden'
  const caret = document.createElement('span')
  caret.textContent = '\u200b'
  const position = textarea.selectionDirection === 'backward' ? textarea.selectionStart : textarea.selectionEnd
  measurement.append(textarea.value.slice(0, position), caret, textarea.value.slice(position), '\u200b')
  mirror.parentElement?.append(measurement)
  measurement.scrollTop = textarea.scrollTop
  const caretBounds = caret.getBoundingClientRect()
  const bounds = textarea.getBoundingClientRect()
  if (caretBounds.height > 0) {
    const bottom = bounds.top + textarea.clientHeight - 8
    if (caretBounds.bottom > bottom) textarea.scrollTop += caretBounds.bottom - bottom
    else if (caretBounds.top < bounds.top) textarea.scrollTop -= bounds.top - caretBounds.top
  }
  measurement.remove()
  syncTextareaMirror()
}

const updateTextareaLayout = async (revealCaret = false) => {
  await nextTick()
  if (!isModalPresented) return
  const textarea = inputTextarea.value
  if (!textarea) return
  if (slots.default && canAutoCollapseHelp && draft.value.length > 0 && textarea.clientHeight > 0
    && textarea.scrollHeight > textarea.clientHeight + 1) {
    canAutoCollapseHelp = false
    isHelpExpanded.value = false
    await nextTick()
  }
  syncTextareaMirror()
  if (revealCaret) keepCaretVisible()
}

const toggleHelp = () => {
  canAutoCollapseHelp = false
  isHelpExpanded.value = !isHelpExpanded.value
  void updateTextareaLayout(true)
}

const stopObservingTextarea = () => {
  if (textareaResizeFrame !== null) cancelAnimationFrame(textareaResizeFrame)
  textareaResizeFrame = null
  if (focusTimeout) clearTimeout(focusTimeout)
  focusTimeout = null
  isModalPresented = false
  textareaResizeObserver?.disconnect()
  textareaResizeObserver = null
}

const focusTextarea = () => {
  if (focusTimeout) clearTimeout(focusTimeout)
  focusTimeout = setTimeout(() => {
    focusTimeout = null
    inputTextarea.value?.focus()
  }, 300)
}

watch(draft, () => { void updateTextareaLayout() }, { flush: 'post' })
watch(activeWordRange, () => { void nextTick(syncTextareaMirror) }, { flush: 'post' })

const rememberCursorPosition = async () => {
  const textarea = inputTextarea.value
  if (!textarea) { return }

  lastCursorStart.value = textarea.selectionStart ?? draft.value.length
  lastCursorEnd.value = textarea.selectionEnd ?? draft.value.length
}

const setCursorPosition = async (position: number) => {
  const boundedPosition = Math.max(0, Math.min(position, draft.value.length))
  pendingCursorPosition.value = boundedPosition
  await nextTick()
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const textarea = inputTextarea.value
    if (textarea && document.activeElement === textarea) {
      textarea.setSelectionRange(boundedPosition, boundedPosition)
      lastCursorStart.value = boundedPosition
      lastCursorEnd.value = boundedPosition
      pendingCursorPosition.value = null
      syncTextareaMirror()
      keepCaretVisible()
      return
    }
    await new Promise((resolve) => setTimeout(resolve, 60))
  }
}

const snapshotTextarea = (): TextInputSnapshot => {
  const textarea = inputTextarea.value
  return {
    text: textarea?.value ?? draft.value,
    selectionStart: textarea?.selectionStart ?? lastCursorStart.value ?? draft.value.length,
    selectionEnd: textarea?.selectionEnd ?? lastCursorEnd.value ?? draft.value.length,
    isComposing: isComposing.value,
  }
}

const proof = useProofreadingInput({
  id: assistSessionId, enabled: computed(() => !props.modelValue.isEnhancing), input: inputTextarea, text: draft,
  snapshot: snapshotTextarea,
  apply: snapshot => {
    clearTypingSnapshotTimeout()
    createTypingSnapshot()
    assistRevision++
    draft.value = snapshot.text
    if (inputTextarea.value) {
      inputTextarea.value.value = snapshot.text
      inputTextarea.value.setSelectionRange(snapshot.selectionStart, snapshot.selectionEnd)
    }
    lastCursorStart.value = snapshot.selectionStart
    lastCursorEnd.value = snapshot.selectionEnd
    lastInputSnapshot = snapshot
    pendingBeforeInput.value = null
    createTypingSnapshot()
    void nextTick(syncTextareaMirror)
  },
})

const applyAssistMutation = async (mutation: TextMutation) => {
  isApplyingAssistMutation.value = true
  draft.value = draft.value.slice(0, mutation.start) + mutation.replacement + draft.value.slice(mutation.end)
  lastCursorStart.value = mutation.cursor
  lastCursorEnd.value = mutation.cursor
  // Das native Eingabeelement sofort aktualisieren, auch während beforeinput.
  if (inputTextarea.value) {
    inputTextarea.value.value = draft.value
    inputTextarea.value.setSelectionRange(mutation.cursor, mutation.cursor)
  }
  lastInputSnapshot = snapshotTextarea()
  scheduleTypingSnapshot()
  await nextTick()
  await setCursorPosition(mutation.cursor)
  setTimeout(() => { isApplyingAssistMutation.value = false }, 0)
}

const refreshTextSuggestions = async () => {
  if (!isTextAssistAvailable.value || !isEditing.value || isComposing.value || isDictionaryOpen.value || isTemplateOpen.value) {
    textSuggestions.value = []
    return
  }
  const revision = ++assistRevision
  const suggestions = await textAssistService.getSuggestions(
    assistSessionId,
    props.assistContextId,
    snapshotTextarea(),
  )
  if (revision === assistRevision) textSuggestions.value = suggestions
}

const processAssistInput = async (before: TextInputSnapshot, event: InputEvent, after = snapshotTextarea()) => {
  const revision = ++assistRevision
  const allowAutomaticCorrection = proof.active.value && proof.status.status === 'ready'
  assistInputsInFlight += 1
  try {
    await textAssistInitialization
    if (!isTextAssistAvailable.value || revision !== assistRevision) return
    const update = await textAssistService.processInput({
      sessionId: assistSessionId,
      contextId: props.assistContextId,
      before,
      after,
      inputType: event.inputType || 'insertText',
      data: event.data,
    }, {}, 'default', { isCurrent: () => revision === assistRevision })
    if (revision !== assistRevision) return
    if (update.mutation) await applyAssistMutation(update.mutation)
    if (revision === assistRevision) {
      textSuggestions.value = update.suggestions
      proof.changed({ sessionId: assistSessionId, contextId: props.assistContextId, before, after: snapshotTextarea(),
        inputType: event.inputType || 'insertText', data: event.data }, allowAutomaticCorrection)
    }
  }
  finally {
    assistInputsInFlight -= 1
  }
}

// ############################################################################

const clearTypingSnapshotTimeout = () => {
  if (!typingSnapshotTimeout) {
    return
  }

  clearTimeout(typingSnapshotTimeout)
  typingSnapshotTimeout = null
}

const createTypingSnapshot = () => {
  if (!isEditing.value) {
    return
  }

  const updated = cloneModelValue()
  updated.commitEdit(draft.value)
  updated.beginEdit()
  emitUpdated(updated)

  draft.value = updated.value
}

const scheduleTypingSnapshot = () => {
  if (!isEditing.value) {
    return
  }

  clearTypingSnapshotTimeout()
  typingSnapshotTimeout = setTimeout(() => {
    typingSnapshotTimeout = null
    createTypingSnapshot()
  }, 500)
}

const handleBeforeInput = (event: InputEvent) => {
  if (event.defaultPrevented) return
  if (isTemplateOpen.value) {
    isTemplateOpen.value = false
    templateSnapshot = null
  }
  const current = snapshotTextarea()
  const before = snapshotBeforeInput(current, lastInputSnapshot, event.inputType)
  pendingBeforeInput.value = before
  // Eine native IME-Auswahl wird nach dem Löschen geprüft, ohne den Löschvorgang abzubrechen.
  if (current.selectionStart !== current.selectionEnd) return
  if (event.isComposing || isComposing.value) return
  if (event.inputType !== 'deleteContentBackward' || !event.cancelable) return

  if (proof.session.undo(true, before)) { event.preventDefault(); pendingBeforeInput.value = null; return }

  const mutation = textAssistService.handleBackspace(assistSessionId, before)
  if (!mutation) return
  event.preventDefault()
  pendingBeforeInput.value = null
  assistRevision += 1
  void applyAssistMutation(mutation).then(refreshTextSuggestions)
}

const handleInput = (event: Event) => {
  void rememberCursorPosition()

  if (!isEditing.value) {
    return
  }

  scheduleTypingSnapshot()
  const inputEvent = event as InputEvent
  const after = snapshotTextarea()
  const before = pendingBeforeInput.value ?? lastInputSnapshot ?? after
  pendingBeforeInput.value = null
  lastInputSnapshot = after
  if (inputEvent.isComposing || isComposing.value) {
    textSuggestions.value = []
    return
  }
  if (proof.session.undoAfterDeletion(before, after, inputEvent.inputType)) return
  proof.session.observe(after.text)
  const mutation = undoAfterBackwardDeletion(before, after, inputEvent.inputType, snapshot =>
    textAssistService.handleBackspace(assistSessionId, snapshot))
  if (mutation) {
    assistRevision += 1
    void applyAssistMutation(mutation).then(refreshTextSuggestions)
    return
  }
  void processAssistInput(before, inputEvent, after)
}

const handleFocus = async () => {
  lastInputSnapshot = snapshotTextarea()
  isEditing.value = true
  suggestionScope.activate(suggestionOwner, (suggestion) => { void applyTextSuggestion(suggestion) })
  const revision = assistRevision

  const updated = cloneModelValue()
  updated.beginEdit()
  emitUpdated(updated)
  rememberCursorPosition()
  await textAssistInitialization
  if (revision === assistRevision) await refreshTextSuggestions()
}

const handleBlur = () => {
  textAssistService.cancelLocationFollowUp(assistSessionId)
  assistRevision += 1
  pendingBeforeInput.value = null
  lastInputSnapshot = null
  clearTypingSnapshotTimeout()
  rememberCursorPosition()
  textAssistService.invalidateSession(assistSessionId, snapshotTextarea())
  textSuggestions.value = []
  suggestionScope.clear(suggestionOwner)
  isEditing.value = false

  const updated = cloneModelValue()
  updated.setText(draft.value)
  emitUpdated(updated)

  draft.value = updated.value
}

const handleCompositionStart = () => {
  compositionBefore.value = snapshotTextarea()
  isComposing.value = true
  pendingBeforeInput.value = null
  assistRevision += 1
  textAssistService.invalidateSession(assistSessionId, compositionBefore.value, true)
  textSuggestions.value = []
}

const handleCompositionEnd = async (event: CompositionEvent) => {
  isComposing.value = false
  await nextTick()
  const before = compositionBefore.value ?? snapshotTextarea()
  compositionBefore.value = null
  const after = snapshotTextarea()
  lastInputSnapshot = after
  const inputEvent = new InputEvent('input', {
    data: event.data,
    inputType: 'insertCompositionText',
    isComposing: false,
  })
  await processAssistInput(before, inputEvent, after)
}

const handleSelectionInteraction = (event: Event) => {
  if (isApplyingAssistMutation.value || isComposing.value || isTemplateOpen.value) return
  if (event instanceof KeyboardEvent && !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) return
  void rememberCursorPosition()
  if (assistInputsInFlight > 0) return
  const snapshot = snapshotTextarea()
  proof.session.selectionChanged(snapshot)
  if (sameInputSnapshot(lastInputSnapshot, snapshot)) return
  lastInputSnapshot = snapshot
  assistRevision += 1
  textAssistService.invalidateSession(assistSessionId, snapshot)
  void refreshTextSuggestions()
}

const handleDocumentSelectionChange = () => {
  if (isModalOpen.value && document.activeElement === inputTextarea.value) {
    handleSelectionInteraction(new Event('selectionchange'))
  }
}

onMounted(() => document.addEventListener('selectionchange', handleDocumentSelectionChange))

const applyTextSuggestion = async (suggestion: TextSuggestion) => {
  const snapshot = snapshotTextarea()
  const mutation = textAssistService.applySuggestion(
    assistSessionId,
    props.assistContextId,
    snapshot,
    suggestion,
  )
  assistRevision += 1
  if (mutation) await applyAssistMutation(mutation)
  await refreshTextSuggestions()
}

const commitOpenEditIfNeeded = () => {
  clearTypingSnapshotTimeout()

  if (!isEditing.value) {
    return
  }

  isEditing.value = false

  const updated = cloneModelValue()
  updated.setText(draft.value)
  emitUpdated(updated)

  draft.value = updated.value
}

const saveDraft = () => {
  draft.value = draft.value.trim()

  if (isEditing.value) {
    commitOpenEditIfNeeded()
    return
  }

  if (draft.value === props.modelValue.value) {
    return
  }

  const updated = cloneModelValue()
  updated.setText(draft.value)
  emitUpdated(updated)

  draft.value = updated.value
}

const refreshDictionaryEntries = async () => {
  dictionaryEntries.value = await textAssistService.getUserDictionaryEntries()
}

const openDictionary = async () => {
  await rememberCursorPosition()
  dictionaryError.value = ''
  await refreshDictionaryEntries()
  isDictionaryOpen.value = true
}

const closeDictionary = async () => {
  if (!isDictionaryOpen.value) return
  isDictionaryOpen.value = false
  dictionaryError.value = ''
  focusTextarea()
  await setCursorPosition(lastCursorStart.value)
}

const handleDictionaryAction = async () => {
  if (isDictionaryBusy.value || isComposing.value || !isTextAssistReady.value || !isTextAssistAvailable.value) return
  // Vor dem Warten auf den Speicher erfassen; spätere Eingaben dürfen den zu speichernden Inhalt nicht ändern.
  const selectedText = selectedDictionaryText.value
  if (!selectedText) {
    await openDictionary()
    return
  }

  const textarea = inputTextarea.value
  if (textarea && document.activeElement !== textarea) {
    const { scrollTop, scrollLeft } = textarea
    const start = lastCursorStart.value
    const end = lastCursorEnd.value
    const direction = textarea.selectionDirection
    textarea.focus({ preventScroll: true })
    textarea.setSelectionRange(start, end, direction)
    textarea.scrollTop = scrollTop
    textarea.scrollLeft = scrollLeft
  }

  isDictionaryBusy.value = true
  let message: string
  try {
    const result = await textAssistService.addUserWord(selectedText)
    message = result === 'already-present' ? 'Bereits im Wörterbuch vorhanden.' : 'Zum Wörterbuch hinzugefügt.'
  }
  catch {
    message = 'Die Auswahl konnte nicht hinzugefügt werden. Bitte erneut versuchen.'
  }
  finally {
    isDictionaryBusy.value = false
  }
  const toast = await toastController.create({ message, duration: 2200, position: 'top' })
  await toast.present()
}

const addDictionaryWord = async (word: string) => {
  dictionaryError.value = ''
  isDictionaryBusy.value = true
  try {
    await textAssistService.addUserWord(word)
    await refreshDictionaryEntries()
  }
  catch (error) {
    dictionaryError.value = error instanceof Error ? error.message : 'Das Wort konnte nicht hinzugefügt werden.'
  }
  finally {
    isDictionaryBusy.value = false
  }
}

const removeDictionaryWord = async (word: string) => {
  dictionaryError.value = ''
  isDictionaryBusy.value = true
  try {
    await textAssistService.removeUserWord(word)
    await refreshDictionaryEntries()
  }
  catch {
    dictionaryError.value = 'Das Wort konnte nicht entfernt werden.'
  }
  finally {
    isDictionaryBusy.value = false
  }
}

//#endregion

//#region Toolbar

const undo = () => {
  if (proof.session.undo()) return
  assistRevision += 1
  textAssistService.cancelLocationFollowUp(assistSessionId)
  textSuggestions.value = []
  commitOpenEditIfNeeded()

  const updated = cloneModelValue()
  updated.undo()
  emitUpdated(updated)

  draft.value = updated.value
}

const redo = () => {
  assistRevision += 1
  textAssistService.cancelLocationFollowUp(assistSessionId)
  textSuggestions.value = []
  commitOpenEditIfNeeded()

  const updated = cloneModelValue()
  updated.redo()
  emitUpdated(updated)

  draft.value = updated.value
}

const deleteText = async () => {
  const confirmDelete = async (): Promise<boolean> => {
    const alert = await alertController.create({
      header: 'Eingaben löschen',
      message: 'Möchtest du die Eingaben wirklich löschen?',
      buttons: [
        {
          text: 'Abbrechen',
          role: 'cancel',
        },
        {
          text: 'Ja, Löschen',
          role: 'destructive',
        },
      ],
    })
    await alert.present()
    const result = await alert.onDidDismiss()
    return result.role === 'destructive'
  }

  const confirmed = await confirmDelete()
  if (!confirmed) {
    return
  }

  const updated = cloneModelValue()
  updated.commitEdit('')

  emitUpdated(updated)

  draft.value = ''
  isEditing.value = false

  isModalOpen.value = false
  lastCursorStart.value = 0
  lastCursorEnd.value = 0
  isComposing.value = false
}

//#endregion

//#region Quickies

const openTemplates = (event: MouseEvent) => {
  if (!canOpenTemplates.value || !templateNodes.value.length) return
  if (isTemplateOpen.value) { closeTemplates(); return }
  templateSnapshot = snapshotTextarea()
  templateKeyboardNavigation.value = !templatePointerActivation && event.detail === 0
  templatePointerActivation = false
  // Ionic positions against the button, rather than the pointer coordinates.
  templateAnchorEvent.value = { target: event.currentTarget } as unknown as Event
  assistRevision += 1
  // Flush pending typing before Ionic's blur/focus presentation lifecycle, so
  // both handlers see the same model and preserve its undo history.
  clearTypingSnapshotTimeout()
  createTypingSnapshot()
  textAssistService.cancelLocationFollowUp(assistSessionId)
  textAssistService.invalidateSession(assistSessionId)
  textSuggestions.value = []
  isTemplateOpen.value = true
}

const closeTemplates = async () => {
  isTemplateOpen.value = false
  const saved = templateSnapshot
  templateSnapshot = null
  if (!isModalOpen.value || isDictionaryOpen.value || isQuickieModalOpen.value) return
  await nextTick()
  const textarea = inputTextarea.value
  if (!textarea) return
  textarea.focus({ preventScroll: true })
  if (saved && saved.text === draft.value) {
    textarea.setSelectionRange(saved.selectionStart, saved.selectionEnd)
    rememberCursorPosition()
  }
  await refreshTextSuggestions()
}

const retainTemplateEditorFocus = () => {
  const textarea = inputTextarea.value
  if (!isModalOpen.value || !textarea || !templateSnapshot) return
  textarea.focus({ preventScroll: true })
  textarea.setSelectionRange(templateSnapshot.selectionStart, templateSnapshot.selectionEnd)
}

const insertTemplate = async (template: TextTemplate) => {
  const snapshot = templateSnapshot
  if (!snapshot || snapshot.text !== draft.value || !canOpenTemplates.value) return
  const mutation = templateInsertion(snapshot, template)
  const textarea = inputTextarea.value
  textarea?.focus({ preventScroll: true })
  assistRevision += 1
  textAssistService.invalidateSession(assistSessionId)
  pendingBeforeInput.value = null
  clearTypingSnapshotTimeout()
  const updated = cloneModelValue()
  updated.commitEdit(snapshot.text)
  draft.value = snapshot.text.slice(0, mutation.start) + mutation.replacement + snapshot.text.slice(mutation.end)
  updated.setText(draft.value)
  updated.beginEdit()
  emitUpdated(updated)
  templateSnapshot = null
  isTemplateOpen.value = false
  isEditing.value = true
  isApplyingAssistMutation.value = true
  if (textarea) {
    textarea.value = draft.value
    textarea.setSelectionRange(mutation.cursor, mutation.cursor)
  }
  lastCursorStart.value = lastCursorEnd.value = mutation.cursor
  lastInputSnapshot = snapshotTextarea()
  if (template.followUp) textAssistService.startTemplateFollowUp(assistSessionId, lastInputSnapshot, template.followUp)
  await setCursorPosition(mutation.cursor)
  await refreshTextSuggestions()
  setTimeout(() => { isApplyingAssistMutation.value = false }, 0)
}

const activeQuickieComponent = computed(() => {
  if (!activeQuickie.value) { return null }
  return activeQuickie.value.component
})

// ############################################################################

const openQuickie = async (quickie: Quickie) => {
  await rememberCursorPosition()
  activeQuickie.value = quickie
  isQuickieModalOpen.value = true
}

const insertQuickieText = async (insertedText: string) => {
  if (!insertedText || insertedText.trim().length === 0) { return }

  commitOpenEditIfNeeded()

  const selectionStart = lastCursorStart.value
  const selectionEnd = lastCursorEnd.value
  const before = draft.value.slice(0, selectionStart)
  const after = draft.value.slice(selectionEnd)
  const insertedTextEnd = before.length + insertedText.length

  draft.value = `${before}${insertedText}${after}`

  const updated = cloneModelValue()
  updated.setText(draft.value)
  emitUpdated(updated)

  focusTextarea()
  pendingCursorPosition.value = insertedTextEnd
  await setCursorPosition(insertedTextEnd)

}

// ############################################################################

const closeQuickieDialog = () => {
  isQuickieModalOpen.value = false
  activeQuickie.value = null
}

const acceptQuickieDialog = async (insertedText: string) => {
  closeQuickieDialog()
  await insertQuickieText(insertedText)
}

//#endregion

onBeforeUnmount(() => {
  textAssistService.cancelLocationFollowUp(assistSessionId)
  assistRevision += 1
  document.removeEventListener('selectionchange', handleDocumentSelectionChange)
  stopObservingTextarea()
  clearTypingSnapshotTimeout()
  textAssistService.invalidateSession(assistSessionId, snapshotTextarea())
  suggestionScope.clear(suggestionOwner)
  void textAssistService.flush()
})

defineExpose({
  openModal,
})

</script>

<style scoped>
.dd-dictionary-add-icon {
  position: relative;
  display: inline-flex;
  font-size: 24px;
}

.dd-dictionary-add-plus {
  position: absolute;
  right: -5px;
  bottom: -4px;
  border-radius: 50%;
  background: var(--ion-toolbar-background, var(--ion-background-color));
  font-size: 15px;
}

.dd-input-textarea {
  width: 100%;
}

.dd-input-textarea .preview {
  margin: 8px 4px;
  font-size: .8rem;
  line-height: 1.3;
  color: var(--ion-color-dark-shade);
  white-space: pre-wrap;
}

.dd-modal-content {
  min-height: 0;
  --overflow: hidden;
}

.dd-modal-content::part(scroll) {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dd-modal-help {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 0 1 auto;
  min-height: 0;
  margin-bottom: 1rem;
  border-radius: 0 0.5rem 0.5rem 0;
  overflow: hidden;
}

.dd-modal-help-collapse {
  display: grid;
  place-items: center;
  flex: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--ion-color-medium);
  cursor: pointer;
}

.dd-modal-help-collapse ion-icon {
  font-size: 1.5rem;
}

.dd-modal-hint {
  flex: 1;
  align-self: stretch;
  min-width: 0;
  min-height: 0;
  margin-bottom: 0;
  overflow-y: auto;
}

.dd-modal-data {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.dd-modal-textarea-wrap {
  flex: 1;
  min-height: 0;
  position: relative;
  width: 100%;
}

.dd-modal-actions {
  position: relative;
  margin-top: 2px;
}

/* The nested action toolbar owns the footer's bottom safe-area padding. */
.dd-input-modal .dd-quickies-before-actions {
  padding-bottom: 0;
}

.dd-modal-actions.has-templates {
  padding-top: 34px;
  background: var(--ion-background-color, #fff);
}

.dd-modal-toolbar {
  margin-inline: -16px;
  width: calc(100% + 2*16px);
  padding-inline: 16px;
}

.has-templates .dd-modal-toolbar {
  --background: var(--ion-toolbar-background, var(--ion-background-color-step-50, #f7f7f7));
}

.dd-template-trigger-wrap {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  z-index: 11;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: var(--ion-background-color, #fff);
  pointer-events: none;
}

.dd-template-trigger {
  flex: 0 0 auto;
  width: 56px;
  height: 56px;
  pointer-events: auto;
  margin: 0;
  --padding-start: 0;
  --padding-end: 0;
  --border-radius: 50%;
  --box-shadow: 0 3px 8px rgb(0 0 0 / 24%);
}

.dd-template-trigger ion-icon {
  font-size: 24px;
}

.dd-modal-textarea,
.dd-modal-textarea-mirror {
  display: block;
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  height: 100%;
  min-height: 0;
  margin: 0;
  padding: 0 0 24px;
  border: 0;
  border-radius: 0;
  outline: none;
  background: transparent;
  color: inherit;
  font-family: var(--ion-font-family, inherit);
  font-size: inherit;
  font-style: inherit;
  font-weight: inherit;
  letter-spacing: inherit;
  line-height: normal;
  text-align: inherit;
  text-decoration: inherit;
  text-indent: inherit;
  text-overflow: inherit;
  text-transform: inherit;
  white-space: pre-wrap;
  word-break: break-word;
  resize: none;
  overflow: hidden;
}

.dd-modal-textarea {
  overflow-y: auto;
  position: relative;
  z-index: 1;
  appearance: none;
  -webkit-appearance: none;
}

.dd-modal-textarea-mirror {
  position: absolute;
  z-index: 2;
  inset: 0;
  height: 100%;
  border-color: transparent;
  color: transparent;
  pointer-events: none;
  user-select: none;
}

.dd-modal-textarea-mirror .dd-active-word {
  color: transparent;
  text-decoration-line: underline;
  text-decoration-color: var(--ion-color-primary-tint, var(--ion-color-primary));
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}

.dd-modal-textarea:focus {
  caret-color: var(--ion-color-primary);
}

.dd-modal-textarea:disabled {
  opacity: 0.38;
}

.dd-modal-textarea::placeholder {
  padding: 0;
  color: inherit;
  font-family: inherit;
  font-style: inherit;
  font-weight: inherit;
  opacity: var(--ion-placeholder-opacity, 0.6);
}

.dd-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.dd-input-modal.is-enhancing .dd-modal-data {
  pointer-events: none;
  opacity: 0.8;
}

.dd-quickie-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.dd-quickie-buttons ion-button {
  flex: 0;
}

.dd-quickie-preview {
  white-space: pre-wrap;
  padding: 0.75rem;
  border: 1px solid var(--ion-color-medium-tint);
  border-radius: 8px;
  margin-bottom: 1rem;
  background: var(--ion-color-light);
}

.dd-quickie-fields {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.dd-quickie-label {
  display: block;
  margin-bottom: 0.4rem;
}

.inheritStyle {
  background-color: var(--card-bg);
}

</style>
<style>
dodo-tag {
  color: var(--dd-tag-color, var(--ion-color-primary));
  font-family: monospace;
  font-size: 1.3em;
  font-weight: bold;
  letter-spacing: -1px;
}
dodo-tag::before { content: '#'; }
.dd-modal-blocks {
  flex: 0 1 auto;
  max-height: 45%;
  min-height: 0;
  overflow-y: auto;
}
.dd-modal-data.has-blocks {
  padding: .5rem 0;
}
</style>
