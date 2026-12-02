import { beforeEach, expect, test, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { loadStoredValue, saveStoredValue } from '@/store/persistence'
import { PROOFREADING_SETTINGS_KEY, useProofreadingSettingsStore } from '@/store/proofreading-settings'
import { proofreadingManager } from '@/services/proofreading/ProofreadingManager'
vi.mock('@/store/persistence', () => ({ loadStoredValue: vi.fn(), saveStoredValue: vi.fn() }))
vi.mock('@/services/proofreading/ProofreadingManager', () => ({ proofreadingManager: {
  initialize: vi.fn(), dispose: vi.fn(),
} }))
beforeEach(() => {
  setActivePinia(createPinia())
  vi.mocked(loadStoredValue).mockReset().mockResolvedValue(null)
  vi.mocked(saveStoredValue).mockReset().mockResolvedValue(undefined)
  vi.mocked(proofreadingManager.dispose).mockClear()
  vi.mocked(proofreadingManager.initialize).mockReset().mockResolvedValue(undefined)
})
test('defaults new and existing installations to app without touching the old dictionary storage', async () => {
  const store = useProofreadingSettingsStore()
  await store.hydrate()
  expect(store.mode).toBe('app')
  expect(loadStoredValue).toHaveBeenCalledExactlyOnceWith(PROOFREADING_SETTINGS_KEY)
  expect(saveStoredValue).not.toHaveBeenCalled()
  await store.hydrate()
  expect(proofreadingManager.initialize).toHaveBeenCalledOnce()
})
test('hydrates system mode before activating any checks', async () => {
  vi.mocked(loadStoredValue).mockResolvedValue({ version: 1, mode: 'system' })
  const store = useProofreadingSettingsStore()
  await store.hydrate()
  expect(store.mode).toBe('system')
  expect(store.hydrated).toBe(true)
  expect(proofreadingManager.dispose).toHaveBeenCalledOnce()
  expect(proofreadingManager.initialize).not.toHaveBeenCalled()
})
test('waits for the saved mode before warming the engine', async () => {
  let resolve!: (value: { version: number; mode: string }) => void
  vi.mocked(loadStoredValue).mockReturnValueOnce(new Promise(done => { resolve = done }))
  const store = useProofreadingSettingsStore()
  const hydration = store.hydrate()
  expect(proofreadingManager.initialize).not.toHaveBeenCalled()
  resolve({ version: 1, mode: 'system' })
  await hydration
  expect(proofreadingManager.initialize).not.toHaveBeenCalled()
  await store.setMode('app')
  expect(proofreadingManager.initialize).toHaveBeenCalledOnce()
})
test('does not await engine initialization or fail hydration when it rejects', async () => {
  let reject!: (error: Error) => void
  vi.mocked(proofreadingManager.initialize).mockReturnValueOnce(new Promise((_resolve, fail) => { reject = fail }))
  const store = useProofreadingSettingsStore()
  await store.hydrate()
  expect(store.hydrated).toBe(true)
  reject(new Error('worker unavailable'))
  await Promise.resolve()
  expect(store.mode).toBe('app')
})
test('does not warm the default app mode when a stored system preference is deferred by composition', async () => {
  let resolve!: (value: { version: number; mode: string }) => void
  vi.mocked(loadStoredValue).mockReturnValueOnce(new Promise(done => { resolve = done }))
  const store = useProofreadingSettingsStore()
  const hydration = store.hydrate()
  store.beginComposition('editor')
  resolve({ version: 1, mode: 'system' })
  await hydration
  expect(store.mode).toBe('app')
  expect(store.selectedMode).toBe('system')
  expect(proofreadingManager.initialize).not.toHaveBeenCalled()
  store.endComposition('editor')
  expect(store.mode).toBe('system')
  expect(proofreadingManager.dispose).toHaveBeenCalledOnce()
  expect(proofreadingManager.initialize).not.toHaveBeenCalled()
})
test('retries failed settings hydration without starting from an unconfirmed default', async () => {
  vi.mocked(loadStoredValue).mockRejectedValueOnce(new Error('storage'))
  const store = useProofreadingSettingsStore()
  await expect(store.hydrate()).rejects.toThrow('storage')
  expect(store.hydrated).toBe(false)
  expect(proofreadingManager.initialize).not.toHaveBeenCalled()
  await store.hydrate()
  expect(proofreadingManager.initialize).toHaveBeenCalledOnce()
})
test('defers effective mode until all compositions finish; a failed write preserves the old mode', async () => {
  const store = useProofreadingSettingsStore()
  await store.hydrate()
  store.beginComposition('one'); store.beginComposition('two')
  await store.setMode('system')
  expect(store.selectedMode).toBe('system'); expect(store.mode).toBe('app')
  expect(proofreadingManager.dispose).not.toHaveBeenCalled()
  store.endComposition('one'); expect(store.mode).toBe('app')
  expect(proofreadingManager.dispose).not.toHaveBeenCalled()
  store.endComposition('two'); expect(store.mode).toBe('system'); expect(store.generation).toBe(1)
  expect(proofreadingManager.dispose).toHaveBeenCalledOnce()
  vi.mocked(saveStoredValue).mockRejectedValueOnce(new Error('storage'))
  await expect(store.setMode('app')).rejects.toThrow('storage')
  expect(store.mode).toBe('system')
  expect(proofreadingManager.initialize).toHaveBeenCalledOnce()
  await store.setMode('app'); expect(store.mode).toBe('app'); expect(store.generation).toBe(2)
  expect(saveStoredValue).toHaveBeenLastCalledWith(PROOFREADING_SETTINGS_KEY, { version: 1, mode: 'app' })
  expect(proofreadingManager.initialize).toHaveBeenCalledTimes(2)
})
