import { proofreadingManager } from '@/services/proofreading/ProofreadingManager'
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { loadStoredValue, saveStoredValue } from './persistence'
import type { ProofreadingMode } from '@/services/proofreading/types'

export const PROOFREADING_SETTINGS_KEY = 'proofreading_settings_v1'
export const useProofreadingSettingsStore = defineStore('proofreading-settings', () => {
  const mode = ref<ProofreadingMode>('app')
  const selectedMode = ref<ProofreadingMode>('app')
  const generation = ref(0)
  const hydrated = ref(false)
  const composingOwners = new Set<string>()
  let hydration: Promise<void> | null = null
  let writeQueue = Promise.resolve()

  // Keep the shared worker warm independently of mounted or focused editors.
  // Wait for the saved preference before starting any engine work.
  watch([hydrated, mode, selectedMode], ([ready, effectiveMode, requestedMode]) => {
    // A stored system preference can still be waiting for an early composition to end.
    if (!ready || effectiveMode !== requestedMode) return
    if (effectiveMode === 'app') void proofreadingManager.initialize().catch(() => undefined)
    else proofreadingManager.dispose()
  }, { flush: 'sync' })

  function applySelectedMode() {
    if (composingOwners.size || mode.value === selectedMode.value) return
    mode.value = selectedMode.value
    generation.value++
  }
  function hydrate(): Promise<void> {
    if (hydrated.value) return Promise.resolve()
    hydration ??= loadStoredValue<{ version: number; mode: string }>(PROOFREADING_SETTINGS_KEY).then(stored => {
      selectedMode.value = stored?.version === 1 && stored.mode === 'system' ? 'system' : 'app'
      applySelectedMode()
      hydrated.value = true
    }).catch(error => { hydration = null; throw error })
    return hydration
  }
  function setMode(next: ProofreadingMode): Promise<void> {
    if (next !== 'app' && next !== 'system') return Promise.reject(new Error('Ungültiger Textprüfungsmodus'))
    const operation = writeQueue.then(async () => {
      await hydrate()
      await saveStoredValue(PROOFREADING_SETTINGS_KEY, { version: 1, mode: next })
      selectedMode.value = next
      applySelectedMode()
    })
    writeQueue = operation.catch(() => undefined)
    return operation
  }
  function beginComposition(owner: string) { composingOwners.add(owner) }
  function endComposition(owner: string) { composingOwners.delete(owner); applySelectedMode() }
  return { mode, selectedMode, generation, hydrated, hydrate, setMode, beginComposition, endComposition }
})
