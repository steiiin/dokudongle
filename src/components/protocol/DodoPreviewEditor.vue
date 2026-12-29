<template>
  <div class="preview-editor">

    <div class="editor-surface">
      <textarea ref="textarea" :value="draft" :aria-label="mode === 'edit' ? 'Protokolltext bearbeiten' : 'Protokolltext mit Änderungen'"
        :readonly="!editable" :spellcheck="editable && !proof.suppressNative.value"
        :autocorrect="editable && !proof.suppressNative.value ? 'on' : 'off'"
        :autocapitalize="editable && !proof.suppressNative.value ? 'sentences' : 'off'"
        @beforeinput="beforeInput" @input="input" @compositionstart="compositionStart" @compositionend="compositionEnd"
        @focus="selectionChanged" @click="selectionChanged" @select="selectionChanged" @keyup="selectionChanged"
        @scroll="syncMirror" />
      <DodoProofreading v-if="editable" :input="textarea" :issues="proof.issues.value" :active="proof.active.value" :status="proof.status.status"
        @replace="(issue, replacement) => proof.session.replace(issue, replacement)"
        @ignore="issue => proof.session.ignore(issue)" @add-word="proof.addWord" @retry="proof.retry" />
      <div v-if="mode === 'changes'" ref="mirror" class="text-mirror"><template v-for="(part, index) in parts" :key="part.difference?.id ?? index"><span
        v-if="part.difference" class="difference" :class="[part.difference.changeType, { deletion: !part.text }]"
        role="button" :tabindex="readonly ? -1 : 0" :aria-disabled="readonly"
        :aria-label="part.text ? `Textänderung auswählen: ${part.text}` : 'Gelöschten Text auswählen'"
        :data-difference-id="part.difference.id"
        :data-change-type="part.difference.changeType"
        :data-conflict-id="part.difference.kind === 'conflict' ? part.difference.id : undefined" @pointerdown.prevent
        @click="openDifference(part.difference.id, $event)"
        @keydown.enter.prevent="openDifference(part.difference.id, $event)"
        @keydown.space.prevent="openDifference(part.difference.id, $event)"
      >{{ part.text }}</span><span v-else aria-hidden="true">{{ part.text }}</span></template>{{ '\u200b' }}</div>
    </div>
    <IonPopover :is-open="!!selected" :event="popoverEvent" @didDismiss="selectedId = null">
      <div v-if="selected" class="conflict-options">
        <template v-if="selected.changeType === 'conflict'">
          <p class="alternative">{{ selected.userText || '(Text entfernen)' }}</p>
          <IonButton expand="block" color="success" @click="resolve('user')">Eigener Text</IonButton>
          <hr>
          <p class="alternative">{{ selected.generatedText || '(Text entfernen)' }}</p>
          <IonButton expand="block" color="danger" @click="resolve('generated')">Neuer Text</IonButton>
        </template>
        <template v-else-if="selected.changeType === 'insertion'">
          <p class="alternative">{{ selected.userText }}</p>
          <IonButton expand="block" color="danger" @click="resolve('generated')">Eingefügtes entfernen</IonButton>
        </template>
        <template v-else>
          <template v-if="selected.changeType === 'replacement'">
            <p class="alternative">{{ selected.userText }}</p>
            <hr>
          </template>
          <p class="alternative">{{ selected.generatedText }}</p>
          <IonButton expand="block" color="success" @click="resolve('generated')">{{
            selected.changeType === 'deletion' ? 'Gelöschtes wiederherstellen' : 'Generierten Text wiederherstellen'
          }}</IonButton>
        </template>
      </div>
    </IonPopover>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import DodoProofreading from '@/components/inputs/DodoProofreading.vue'
import { useProofreadingInput } from '@/services/proofreading/useProofreadingInput'
import { snapshotBeforeInput } from '@/services/text-assist/input-events'
import type { TextInputSnapshot } from '@/services/text-assist/types'
import type { PreviewDifference, PreviewDocument } from '@/utils/preview-document'
import { previewDifferences, textEdits } from '@/utils/preview-document'

const props = defineProps<{ document: PreviewDocument; mode: 'edit' | 'changes'; readonly?: boolean }>()
const emit = defineEmits<{
  edit: [text: string]
  resolve: [id: string, choice: 'user' | 'generated']
  'composition-change': [composing: boolean]
}>()
const textarea = ref<HTMLTextAreaElement | null>(null)
const mirror = ref<HTMLDivElement>()
const draft = ref(props.document.text)
const composing = ref(false)
const editable = computed(() => props.mode === 'edit' && !props.readonly)
const sessionId = `preview-${useId()}`
let lastSnapshot: TextInputSnapshot | null = null
let pendingBeforeInput: TextInputSnapshot | null = null
let compositionBefore: TextInputSnapshot | null = null
const snapshot = (): TextInputSnapshot => ({
  text: textarea.value?.value ?? draft.value,
  selectionStart: textarea.value?.selectionStart ?? draft.value.length,
  selectionEnd: textarea.value?.selectionEnd ?? draft.value.length,
  isComposing: composing.value,
})
const proof = useProofreadingInput({
  id: sessionId, enabled: editable, input: textarea, text: draft, snapshot,
  apply: value => {
    if (!editable.value || composing.value) return
    draft.value = value.text
    if (textarea.value) {
      const scrollTop = textarea.value.scrollTop
      textarea.value.value = value.text
      textarea.value.setSelectionRange(value.selectionStart, value.selectionEnd)
      textarea.value.scrollTop = scrollTop
    }
    lastSnapshot = value
    pendingBeforeInput = null
    emit('edit', value.text)
  },
})
const selectedId = ref<string | null>(null)
const popoverEvent = ref<Event>()
const differences = computed(() => previewDifferences(props.document))
const selected = computed(() => differences.value.find(item => item.id === selectedId.value))
const parts = computed(() => {
  const result: { text: string; difference?: PreviewDifference }[] = []
  let position = 0
  // During IME composition the native text remains authoritative; highlights resume on commit.
  for (const difference of composing.value ? [] : differences.value) {
    result.push({ text: draft.value.slice(position, difference.start) })
    result.push({ text: draft.value.slice(difference.start, difference.end), difference })
    position = difference.end
  }
  result.push({ text: draft.value.slice(position) })
  return result
})

watch(() => props.document, () => { selectedId.value = null })
watch(composing, value => {
  selectedId.value = null
  emit('composition-change', value)
}, { flush: 'sync' })
watch([() => props.mode, () => props.readonly], () => {
  selectedId.value = null
  pendingBeforeInput = null
  if (!editable.value) {
    if (composing.value) {
      composing.value = false
      compositionBefore = null
      draft.value = props.document.text
      if (textarea.value) textarea.value.value = draft.value
    }
    textarea.value?.blur()
  }
  lastSnapshot = snapshot()
  void nextTick(syncMirror)
}, { flush: 'sync' })

function syncMirror() {
  if (!textarea.value || !mirror.value) return
  mirror.value.style.width = `${textarea.value.clientWidth}px`
  mirror.value.scrollTop = textarea.value.scrollTop
  mirror.value.scrollLeft = textarea.value.scrollLeft
}

watch(() => props.document.text, async text => {
  if (composing.value || text === draft.value) return
  const input = textarea.value
  const edits = textEdits(draft.value, text, true)
  const mapPosition = (position: number) => {
    let shift = 0
    for (const edit of edits) {
      if (position < edit.start) break
      if (position <= edit.end) return edit.start + shift + edit.text.length
      shift += edit.text.length - (edit.end - edit.start)
    }
    return position + shift
  }
  const start = mapPosition(input?.selectionStart ?? 0)
  const end = mapPosition(input?.selectionEnd ?? 0)
  const scrollTop = input?.scrollTop ?? 0
  draft.value = text
  await nextTick()
  if (input) {
    input.setSelectionRange(start, end)
    input.scrollTop = scrollTop
  }
  lastSnapshot = snapshot()
  pendingBeforeInput = null
  syncMirror()
})

function selectionChanged() {
  if (composing.value || pendingBeforeInput) return
  lastSnapshot = snapshot()
  proof.session.selectionChanged(lastSnapshot)
}

function beforeInput(event: Event) {
  const native = event as InputEvent
  if (!editable.value || native.defaultPrevented) return
  const current = snapshot()
  const before = snapshotBeforeInput(current, lastSnapshot, native.inputType)
  pendingBeforeInput = before
  if (composing.value || native.isComposing || current.selectionStart !== current.selectionEnd) return
  if (native.inputType === 'deleteContentBackward' && native.cancelable && proof.session.undo(true, before)) {
    native.preventDefault()
    pendingBeforeInput = null
  }
}

function input(event: Event) {
  if (!editable.value) return
  selectedId.value = null
  const native = event as InputEvent
  const after = snapshot()
  const before = pendingBeforeInput ?? lastSnapshot ?? { ...after, text: draft.value }
  pendingBeforeInput = null
  lastSnapshot = after
  draft.value = after.text
  if (composing.value || native.isComposing) return
  if (proof.session.undoAfterDeletion(before, after, native.inputType)) return
  emit('edit', draft.value)
  if (before.text !== after.text) proof.changed({ sessionId, contextId: 'preview', before, after,
    inputType: native.inputType || 'insertText', data: native.data ?? null })
}

function compositionStart() {
  if (!editable.value) return
  compositionBefore = snapshot()
  pendingBeforeInput = null
  composing.value = true
}

async function compositionEnd(event: CompositionEvent) {
  if (!composing.value) return
  composing.value = false
  const before = compositionBefore
  compositionBefore = null
  if (!editable.value) return
  const after = snapshot()
  draft.value = after.text
  lastSnapshot = after
  pendingBeforeInput = null
  emit('edit', draft.value)
  await nextTick()
  if (before && editable.value && !composing.value && snapshot().text === after.text) {
    proof.changed({ sessionId, contextId: 'preview', before, after, inputType: 'insertCompositionText', data: event.data })
  }
}

function openDifference(id: string, event: Event) {
  if (props.mode !== 'changes' || props.readonly || composing.value) return
  selectedId.value = id
  popoverEvent.value = event
}

function resolve(choice: 'user' | 'generated') {
  if (!selectedId.value || props.mode !== 'changes' || props.readonly) return
  emit('resolve', selectedId.value, choice)
  selectedId.value = null
}

let observer: ResizeObserver | undefined
onMounted(() => {
  if (typeof ResizeObserver !== 'undefined' && textarea.value) {
    observer = new ResizeObserver(syncMirror)
    observer.observe(textarea.value)
  }
  syncMirror()
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.preview-editor { display: flex; flex-direction: column; height: 100%; }
.editor-surface { position: relative; flex: 1; min-height: 0; }
.editor-surface :deep(.dd-proofreading-tools) { left: 1rem; right: auto; bottom: 1rem; max-width: calc(100% - 6rem); }
textarea, .text-mirror {
  position: absolute; inset: 0; box-sizing: border-box; width: 100%; height: 100%;
  border: 0; margin: 0; padding: 1rem 1rem 6rem; font: inherit; line-height: 1.5;
  letter-spacing: normal; tab-size: 8; white-space: pre-wrap; overflow-wrap: break-word;
}
textarea { resize: none; display: block; background: var(--ion-background-color); color: var(--ion-text-color); }
.text-mirror { color: transparent; pointer-events: none; overflow: hidden; user-select: none; }
.difference {
  --marking-rgb: var(--ion-color-warning-rgb, 255, 196, 9);
  background: rgba(var(--marking-rgb), 0.3); border-radius: 2px; pointer-events: auto; cursor: pointer;
}
.difference.insertion { --marking-rgb: var(--ion-color-success-rgb, 45, 211, 111); }
.difference[data-change-type="deletion"] { --marking-rgb: var(--ion-color-danger-rgb, 235, 68, 90); }
.difference:focus-visible { outline: 2px solid rgb(var(--marking-rgb)); }
.deletion {
  position: relative; display: inline-block; width: 1em; height: 1em;
  margin-right: -1em; vertical-align: text-bottom;
}
.deletion::after {
  content: '↧'; position: absolute; left: 0; top: -0.35em; color: rgb(var(--marking-rgb));
  background: var(--ion-background-color); border: 1px solid currentColor; border-radius: 3px;
  line-height: 1; padding: 0.1em; pointer-events: auto;
}
.conflict-options { padding: 1rem; }
.alternative {
  margin: 0; padding: 0 0 .25rem 0;
  font-size: 0.9rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
