import { createPinia, disposePinia, setActivePinia } from 'pinia'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { proofreadingManager } from '@/services/proofreading/ProofreadingManager'
import { useProofreadingInput } from '@/services/proofreading/useProofreadingInput'
import { useProofreadingSettingsStore } from '@/store/proofreading-settings'
import type { ProofreadingRequest, ProofreadingResult } from '@/services/proofreading/types'
import type { TextInputSnapshot } from '@/services/text-assist/types'

const mocks = vi.hoisted(() => ({ factory: vi.fn() }))
vi.mock('@/services/proofreading/ProofreadingManager', async importOriginal => {
  const actual = await importOriginal<typeof import('@/services/proofreading/ProofreadingManager')>()
  return { ...actual, proofreadingManager: new actual.ProofreadingManager(mocks.factory) }
})
vi.mock('@/store/persistence', () => ({
  loadStoredValue: vi.fn().mockResolvedValue(null), saveStoredValue: vi.fn().mockResolvedValue(undefined),
}))
vi.mock('@/services/text-assist', async () => {
  const { ref } = await import('vue')
  return { textAssistService: {
    lexiconRevision: ref(0), userDictionary: { getWords: vi.fn().mockResolvedValue([]) }, recordRejection: vi.fn(),
  } }
})
vi.mock('@/plugins/input-suggestions', () => ({
  setInputSuggestionsOwner: vi.fn(), updateInputSuggestionsOwner: vi.fn(), clearInputSuggestionsOwner: vi.fn(),
}))

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (error: Error) => void
  const promise = new Promise<T>((done, fail) => { resolve = done; reject = fail })
  return { promise, resolve, reject }
}
const findings = (request: ProofreadingRequest): ProofreadingResult => ({
  ...request,
  issues: request.segments.flatMap(segment => Array.from(segment.text.matchAll(/Patietn/g), match => ({
    start: segment.start + match.index!, end: segment.start + match.index! + match[0].length,
    original: match[0], replacements: ['Patient'], ruleId: 'GERMAN_SPELLER_RULE',
    kind: 'spelling' as const, action: 'suggest' as const, message: 'Schreibweise prüfen',
  }))),
})
function createEngine() {
  const initialization = deferred<void>()
  return {
    initialization,
    initialize: vi.fn(() => initialization.promise),
    check: vi.fn(async (request: ProofreadingRequest) => findings(request)),
    dispose: vi.fn(),
  }
}

const wrappers = new Set<VueWrapper>()
let pinia: ReturnType<typeof createPinia>
let engine: ReturnType<typeof createEngine>
beforeEach(() => {
  pinia = createPinia()
  setActivePinia(pinia)
  engine = createEngine()
  mocks.factory.mockReset().mockReturnValue(engine)
})
afterEach(() => {
  for (const wrapper of wrappers) wrapper.unmount()
  wrappers.clear()
  disposePinia(pinia)
  proofreadingManager.dispose()
})

function editor(initial = '') {
  const text = ref(initial), enabled = ref(true), input = ref<HTMLInputElement | null>(null)
  let nativeComposing = false
  let proof!: ReturnType<typeof useProofreadingInput>
  const apply = vi.fn((value: TextInputSnapshot) => {
    text.value = value.text
    input.value!.value = value.text
    input.value!.setSelectionRange(value.selectionStart, value.selectionEnd)
  })
  const snapshot = (): TextInputSnapshot => ({
    text: input.value?.value ?? text.value,
    selectionStart: input.value?.selectionStart ?? text.value.length,
    selectionEnd: input.value?.selectionEnd ?? text.value.length,
    isComposing: nativeComposing,
  })
  const wrapper = mount(defineComponent({
    setup() {
      proof = useProofreadingInput({ id: 'editor', enabled, input, text, snapshot, apply })
      return () => h('input', { ref: input, value: text.value })
    },
  }), { attachTo: document.body })
  wrappers.add(wrapper)
  return {
    proof, input: input.value!, text, enabled, apply, snapshot,
    edit(value: string, inputType = 'insertText') {
      const before = snapshot()
      input.value!.value = value
      text.value = value
      proof.changed({ sessionId: 'editor', contextId: 'test', before, after: snapshot(), inputType, data: null })
    },
    startComposition() {
      input.value!.dispatchEvent(new CompositionEvent('compositionstart'))
      nativeComposing = true
    },
    endComposition() {
      // The composable's listener can run before the component clears its own flag.
      input.value!.dispatchEvent(new CompositionEvent('compositionend'))
      nativeComposing = false
    },
    unmount() { wrapper.unmount(); wrappers.delete(wrapper) },
  }
}

describe('proofreading input readiness', () => {
  test('checks the latest entire text on readiness without rewriting it or moving the caret', async () => {
    const e = editor('Alter Patietn.')
    await flushPromises()
    e.input.focus()
    e.edit('Patietn wach. Zweiter Patietn ')
    e.edit('Patietn wach. Dritter Patietn', 'insertFromPaste')
    e.edit('Patietn wach. Dritter Patietn müde')
    e.input.setSelectionRange(2, 5)
    expect(e.proof.active.value).toBe(true)
    expect(e.proof.status.status).toBe('loading')
    expect(engine.check).not.toHaveBeenCalled()
    engine.initialization.resolve()
    await flushPromises()
    expect(engine.check).toHaveBeenCalledOnce()
    expect(engine.check.mock.calls[0][0].segments.map(segment => segment.text).join('')).toBe(e.text.value)
    expect(e.proof.issues.value).toHaveLength(2)
    expect(e.input.value).toBe('Patietn wach. Dritter Patietn müde')
    expect(e.input.selectionStart).toBe(2)
    expect(e.input.selectionEnd).toBe(5)
    expect(e.apply).not.toHaveBeenCalled()

    e.edit(e.text.value + ' ')
    await flushPromises()
    expect(e.input.value).toBe('Patietn wach. Dritter Patient müde ')
    expect(e.apply).toHaveBeenCalledOnce()
  })

  test('checks prefilled text when focused after the engine is already ready', async () => {
    const e = editor('Patietn')
    engine.initialization.resolve()
    await flushPromises()
    expect(engine.check).not.toHaveBeenCalled()
    e.input.focus()
    await flushPromises()
    expect(e.proof.issues.value).toHaveLength(1)
    expect(e.apply).not.toHaveBeenCalled()
    e.input.blur()
    expect(engine.dispose).not.toHaveBeenCalled()
    e.input.focus()
    await flushPromises()
    expect(e.proof.issues.value).toHaveLength(1)
    expect(mocks.factory).toHaveBeenCalledOnce()
  })

  test.each(['blur', 'unmount', 'disable'] as const)('does not check an inactive field after %s during loading', async action => {
    const e = editor('Patietn')
    await flushPromises()
    e.input.focus()
    if (action === 'blur') e.input.blur()
    if (action === 'unmount') e.unmount()
    if (action === 'disable') e.enabled.value = false
    engine.initialization.resolve()
    await flushPromises()
    expect(engine.check).not.toHaveBeenCalled()
    expect(e.apply).not.toHaveBeenCalled()
    expect(engine.dispose).not.toHaveBeenCalled()
  })

  test('waits for composition to finish before checking text entered during loading', async () => {
    const e = editor()
    await flushPromises()
    e.input.focus()
    e.startComposition()
    e.edit('Patietn wach. Patietn')
    engine.initialization.resolve()
    await flushPromises()
    expect(engine.check).not.toHaveBeenCalled()
    e.endComposition()
    expect(engine.check).not.toHaveBeenCalled()
    await flushPromises()
    expect(engine.check).toHaveBeenCalledOnce()
    expect(e.proof.issues.value).toHaveLength(2)
    expect(e.apply).not.toHaveBeenCalled()
  })

  test.each(['composition', 'blur', 'unmount'] as const)('cancels a deferred composition-end refresh on %s', async action => {
    const e = editor()
    await flushPromises()
    e.input.focus()
    e.startComposition()
    e.edit('Patietn')
    engine.initialization.resolve()
    await flushPromises()
    e.endComposition()
    if (action === 'composition') e.startComposition()
    if (action === 'blur') e.input.blur()
    if (action === 'unmount') e.unmount()
    await nextTick()
    expect(engine.check).not.toHaveBeenCalled()
    if (action === 'composition') {
      e.endComposition()
      await flushPromises()
      expect(e.proof.issues.value).toHaveLength(1)
    }
  })

  test.each(['', 'Patietn'])('retries initialization and catches up even when the field contains %j', async initial => {
    const e = editor(initial)
    await flushPromises()
    e.input.focus()
    engine.initialization.reject(new Error('offline'))
    await flushPromises()
    expect(e.proof.status.status).toBe('error')
    expect(e.proof.active.value).toBe(true)
    const retryEngine = createEngine()
    mocks.factory.mockReturnValue(retryEngine)
    e.proof.retry()
    expect(engine.dispose).toHaveBeenCalledOnce()
    expect(retryEngine.initialize).toHaveBeenCalledOnce()
    e.edit('Patietn wach. Patietn')
    expect(retryEngine.check).not.toHaveBeenCalled()
    retryEngine.initialization.resolve()
    await flushPromises()
    expect(e.proof.issues.value).toHaveLength(2)
    expect(e.apply).not.toHaveBeenCalled()
  })

  test('disposes on system mode and ignores completion of the previous initialization', async () => {
    const e = editor('Patietn')
    await flushPromises()
    e.input.focus()
    const settings = useProofreadingSettingsStore()
    await settings.setMode('system')
    expect(engine.dispose).toHaveBeenCalledOnce()
    const nextEngine = createEngine()
    mocks.factory.mockReturnValue(nextEngine)
    await settings.setMode('app')
    engine.initialization.resolve()
    await flushPromises()
    expect(e.proof.status.status).toBe('loading')
    expect(engine.check).not.toHaveBeenCalled()
    expect(nextEngine.check).not.toHaveBeenCalled()
    nextEngine.initialization.resolve()
    await flushPromises()
    expect(e.proof.issues.value).toHaveLength(1)
    expect(e.apply).not.toHaveBeenCalled()
  })

  test('rejects stale readiness results after the user edits again', async () => {
    const result = deferred<ProofreadingResult>()
    engine.check.mockReturnValueOnce(result.promise)
    const e = editor('Patietn')
    await flushPromises()
    e.input.focus()
    engine.initialization.resolve()
    await flushPromises()
    const request = engine.check.mock.calls[0][0]
    e.edit('Patient')
    result.resolve(findings(request))
    await flushPromises()
    expect(e.proof.issues.value).toEqual([])
    expect(e.input.value).toBe('Patient')
    expect(e.apply).not.toHaveBeenCalled()
  })
})
