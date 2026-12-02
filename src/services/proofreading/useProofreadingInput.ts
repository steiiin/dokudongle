import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch, type Ref } from 'vue'
import medicalWords from '@/assets/dictionaries/medical-forms.json'
import { useProofreadingSettingsStore } from '@/store/proofreading-settings'
import { setInputSuggestionsOwner, updateInputSuggestionsOwner, clearInputSuggestionsOwner } from '@/plugins/input-suggestions'
import { textAssistService } from '../text-assist'
import type { TextInputChange, TextInputSnapshot } from '../text-assist/types'
import { ProofreadingSession } from './ProofreadingSession'
import { proofreadingManager } from './ProofreadingManager'
import type { ProofreadingIssue } from './types'

export function useProofreadingInput(options: {
  id: string; enabled: Ref<boolean>; input: Ref<HTMLInputElement | HTMLTextAreaElement | null>
  words?: Ref<readonly string[]>; text: Ref<string>; snapshot(): TextInputSnapshot; apply(snapshot: TextInputSnapshot): void
}) {
  const settings = useProofreadingSettingsStore()
  const focused = ref(false)
  const composing = ref(false)
  let compositionRevision = 0
  const issues = shallowRef<ProofreadingIssue[]>([])
  const userWords = shallowRef<string[]>([])
  const appMode = computed(() => settings.mode === 'app')
  const active = computed(() => settings.hydrated && appMode.value && options.enabled.value && focused.value)
  const canCheck = computed(() => active.value && proofreadingManager.state.status === 'ready' && !composing.value)
  const suppressNative = computed(() => appMode.value && options.enabled.value)
  const session = new ProofreadingSession({
    id: options.id, snapshot: options.snapshot, apply: options.apply,
    publish: value => { issues.value = value }, check: request => proofreadingManager.check(request),
    words: () => ({ medical: [...medicalWords, ...(options.words?.value ?? [])], user: userWords.value }),
    reject: (issue, replacement) => {
      if (issue.kind !== 'spelling') return
      void textAssistService.recordRejection({ original: issue.original, replacement, start: issue.start,
        end: issue.end, delimiter: '', cursorAfterCorrection: options.snapshot().selectionStart,
        timestamp: Date.now(), contextId: options.id }).catch(console.warn)
    },
  })
  const refreshWords = async () => {
    userWords.value = await textAssistService.userDictionary.getWords()
    if (canCheck.value) session.refresh()
  }
  const focus = () => {
    focused.value = true
    void setInputSuggestionsOwner(options.id, suppressNative.value)
    void settings.hydrate().catch(console.warn)
  }
  const blur = () => {
    focused.value = false
    compositionRevision++
    composing.value = false
    settings.endComposition(options.id)
    void clearInputSuggestionsOwner(options.id)
  }
  const compositionStart = () => {
    compositionRevision++
    composing.value = true
    settings.beginComposition(options.id)
  }
  const compositionEnd = () => {
    const revision = ++compositionRevision
    settings.endComposition(options.id)
    // Component handlers must first commit the native value and clear isComposing.
    void nextTick(() => {
      if (revision !== compositionRevision || options.snapshot().isComposing) return
      composing.value = false
    })
  }
  const beforeInput = (event: Event) => {
    const input = event as InputEvent
    if (input.defaultPrevented || !input.cancelable || input.isComposing) return
    if (input.inputType === 'historyUndo' && session.undo()) input.preventDefault()
  }
  const keydown = (rawEvent: Event) => {
    const event = rawEvent as KeyboardEvent
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z' && session.undo()) event.preventDefault()
  }
  const changed = (change: TextInputChange, allowAutomaticCorrection = true) => {
    if (allowAutomaticCorrection) session.change(change)
    else {
      // Lightweight assistance can finish an older input event after engine readiness.
      session.observe(change.after.text)
      if (canCheck.value) session.refresh()
    }
  }
  const retry = () => {
    if (!active.value) return
    proofreadingManager.dispose()
    void proofreadingManager.initialize().catch(() => undefined)
  }
  const addWord = async (issue: ProofreadingIssue) => {
    if (!issues.value.includes(issue) || options.snapshot().text.slice(issue.start, issue.end) !== issue.original) return
    await textAssistService.userDictionary.addWord(issue.original)
    await refreshWords()
  }
  watch([canCheck, () => settings.generation], () => {
    session.configure(canCheck.value, settings.generation)
    // Readiness and focus both catch up using the current text, without automatic edits.
    if (canCheck.value) session.refresh()
  }, { immediate: true, flush: 'sync' })
  watch([focused, suppressNative], () => {
    if (focused.value) void updateInputSuggestionsOwner(options.id, suppressNative.value)
  }, { immediate: true, flush: 'sync' })
  watch(() => textAssistService.lexiconRevision.value, () => { void refreshWords().catch(console.warn) })
  watch(options.text, value => {
    if (value !== session.currentText) { session.observe(value); if (canCheck.value) session.refresh() }
  }, { flush: 'post' })
  watch(options.input, (input, previous, onCleanup) => {
    if (!input) return
    input.addEventListener('focus', focus)
    input.addEventListener('blur', blur)
    input.addEventListener('compositionstart', compositionStart)
    input.addEventListener('compositionend', compositionEnd)
    input.addEventListener('beforeinput', beforeInput)
    input.addEventListener('keydown', keydown)
    if (document.activeElement === input) focus()
    onCleanup(() => {
      input.removeEventListener('focus', focus); input.removeEventListener('blur', blur)
      input.removeEventListener('compositionstart', compositionStart); input.removeEventListener('compositionend', compositionEnd)
      input.removeEventListener('beforeinput', beforeInput); input.removeEventListener('keydown', keydown)
      blur()
    })
  }, { flush: 'sync' })
  void settings.hydrate().catch(console.warn)
  void refreshWords().catch(console.warn)
  onBeforeUnmount(() => { blur(); session.configure(false, settings.generation) })
  return { issues, focused, appMode, suppressNative, active, status: proofreadingManager.state, session, changed, retry, addWord }
}
