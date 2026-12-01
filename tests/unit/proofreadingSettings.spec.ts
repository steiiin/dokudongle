import { beforeEach, expect, test, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { loadStoredValue, saveStoredValue } from '@/store/persistence'
import { PROOFREADING_SETTINGS_KEY, useProofreadingSettingsStore } from '@/store/proofreading-settings'
import { proofreadingManager } from '@/services/proofreading/ProofreadingManager'
vi.mock('@/store/persistence', () => ({ loadStoredValue: vi.fn(), saveStoredValue: vi.fn() }))
vi.mock('@/services/proofreading/ProofreadingManager', () => ({ proofreadingManager: { dispose: vi.fn() } }))
beforeEach(() => {
  setActivePinia(createPinia())
  vi.mocked(loadStoredValue).mockReset().mockResolvedValue(null)
  vi.mocked(saveStoredValue).mockReset().mockResolvedValue(undefined)
  vi.mocked(proofreadingManager.dispose).mockClear()
})
test('defaults new and existing installations to app without touching the old dictionary storage', async () => {
  const store = useProofreadingSettingsStore()
  await store.hydrate()
  expect(store.mode).toBe('app')
  expect(loadStoredValue).toHaveBeenCalledExactlyOnceWith(PROOFREADING_SETTINGS_KEY)
  expect(saveStoredValue).not.toHaveBeenCalled()
})
test('hydrates system mode before activating any checks', async () => {
  vi.mocked(loadStoredValue).mockResolvedValue({ version: 1, mode: 'system' })
  const store = useProofreadingSettingsStore()
  await store.hydrate()
  expect(store.mode).toBe('system')
  expect(store.hydrated).toBe(true)
  expect(proofreadingManager.dispose).toHaveBeenCalledOnce()
})
test('defers effective mode until all compositions finish; a failed write preserves the old mode', async () => {
  const store = useProofreadingSettingsStore()
  await store.hydrate()
  store.beginComposition('one'); store.beginComposition('two')
  await store.setMode('system')
  expect(store.selectedMode).toBe('system'); expect(store.mode).toBe('app')
  store.endComposition('one'); expect(store.mode).toBe('app')
  store.endComposition('two'); expect(store.mode).toBe('system'); expect(store.generation).toBe(1)
  vi.mocked(saveStoredValue).mockRejectedValueOnce(new Error('storage'))
  await expect(store.setMode('app')).rejects.toThrow('storage')
  expect(store.mode).toBe('system')
  await store.setMode('app'); expect(store.mode).toBe('app'); expect(store.generation).toBe(2)
  expect(saveStoredValue).toHaveBeenLastCalledWith(PROOFREADING_SETTINGS_KEY, { version: 1, mode: 'app' })
})
