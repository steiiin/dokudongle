import { Blob as NodeBlob } from 'node:buffer'
import { createPinia, setActivePinia } from 'pinia'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import {
  DOKU_AUDIT_STORAGE_KEY, DOKU_STORAGE_KEY, loadProtocolAuditEntries,
  type ProtocolAuditEntry,
} from '@/store/persistence'

const mocks = vi.hoisted(() => ({
  data: new Map<string, unknown>(),
  get: vi.fn(),
  set: vi.fn(),
  save: vi.fn(),
  platform: 'android',
  createObjectURL: vi.fn(),
  revokeObjectURL: vi.fn(),
}))
vi.mock('@ionic/storage', () => ({
  Storage: class {
    async create() { return this }
    get(key: string) { return mocks.get(key) }
    set(key: string, value: unknown) { return mocks.set(key, value) }
  },
}))
vi.mock('@capacitor/core', async importOriginal => ({
  ...await importOriginal<typeof import('@capacitor/core')>(),
  Capacitor: { getPlatform: () => mocks.platform },
}))
vi.mock('@/plugins/audit-export', () => ({ AuditExport: { save: mocks.save } }))

const legacyEntry = (): ProtocolAuditEntry => ({
  schemaVersion: 1,
  resetAt: '2026-12-03T10:00:00.000Z',
  protocolText: 'Ärztin: "Grüße"\nZweite Zeile\\Ende',
  situation: 'Übelkeit\r\nKeine Allergien',
})
const seed = (...entries: ProtocolAuditEntry[]) => mocks.data.set(DOKU_AUDIT_STORAGE_KEY, structuredClone(entries))
const exportedEntries = (call = 0): ProtocolAuditEntry[] => mocks.save.mock.calls[call][0].content
  .trimEnd().split('\n').map((line: string) => JSON.parse(line))

beforeEach(() => {
  vi.resetAllMocks()
  mocks.data.clear()
  mocks.platform = 'android'
  mocks.get.mockImplementation(async (key: string) => structuredClone(mocks.data.get(key) ?? null))
  mocks.set.mockImplementation(async (key: string, value: unknown) => { mocks.data.set(key, structuredClone(value)) })
  mocks.save.mockResolvedValue({ saved: true })
  mocks.createObjectURL.mockReturnValue('blob:debug-test')
  vi.stubGlobal('Blob', NodeBlob)
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = mocks.createObjectURL
    static revokeObjectURL = mocks.revokeObjectURL
  })
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-03T10:30:00.000Z'))
  setActivePinia(createPinia())
})
afterEach(() => {
  vi.runOnlyPendingTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('protocol debug capture', () => {
  test.each(['newProtocol', 'autoResetProtocol'] as const)('%s captures final text and detached full inputs before reset', async action => {
    const store = useDokuStore()
    store.doku.situation.setText('Übelkeit\nSeit gestern')
    store.doku.ident.age.timespan = 42
    store.doku.flavors.trauma = true
    store.doku.textAreaBlocks.kopfschmerz.details.location = ['gesamter Kopf']
    store.editPreview('Manuell überarbeiteter Freitext\n"Vollständig"')
    const previous = store.doku
    await store[action]()
    const [entry] = await loadProtocolAuditEntries()
    expect(entry).toMatchObject({
      id: expect.any(String), schemaVersion: 1, resetAt: '2026-12-03T10:30:00.000Z',
      protocolText: 'Manuell überarbeiteter Freitext\n"Vollständig"',
      situation: 'Übelkeit\nSeit gestern',
      doku: {
        ident: { age: { timespan: 42, unit: 'years' } },
        flavors: { trauma: true },
        situation: { _text: 'Übelkeit\nSeit gestern' },
        textAreaBlocks: { kopfschmerz: { details: { location: ['gesamter Kopf'] } } },
      },
    })
    const writtenEntry = mocks.set.mock.calls.find(([key]) => key === DOKU_AUDIT_STORAGE_KEY)![1][0]
    expect(Object.getPrototypeOf(writtenEntry.doku.situation)).toBe(Object.prototype)
    previous.situation.setText('Changed after capture')
    previous.textAreaBlocks.kopfschmerz.details.location.push('Wunde')
    expect(writtenEntry.doku.situation._text).toBe('Übelkeit\nSeit gestern')
    expect(writtenEntry.doku.textAreaBlocks.kopfschmerz.details.location).toEqual(['gesamter Kopf'])
    expect(store.doku.situation.value).toBe('')
    await store.newProtocol()
    const entries = await loadProtocolAuditEntries()
    expect(entries).toHaveLength(2)
    expect(entries[1].id).not.toBe(entry.id)
    expect(entries[1].doku?.situation._text).toBe('')
  })
})

describe('protocol debug export', () => {
  test('exports legacy and new entries as JSONL and persists cleanup across reloads', async () => {
    seed(legacyEntry())
    const store = useDokuStore()
    store.doku.situation.setText('Neue Eingabe')
    await store.newProtocol()
    const persistedProtocol = structuredClone(mocks.data.get(DOKU_STORAGE_KEY))
    store.doku.situation.setText('Unfinished current protocol')
    const current = store.doku
    const history = store.protocolHistory
    await expect(store.downloadProtocolAuditJsonl()).resolves.toBe('downloaded')
    const options = mocks.save.mock.calls[0][0]
    expect(options.fileName).toBe('dokudongle-audit-2026-12-03T10-30-00-000Z.jsonl')
    expect(options.content.endsWith('\n')).toBe(true)
    expect(options.content.split('\n')).toHaveLength(3)
    const batch = exportedEntries()
    expect(batch[0]).toEqual({ ...legacyEntry(), id: expect.any(String) })
    expect(batch[0]).not.toHaveProperty('doku')
    expect(batch[1].doku?.situation._text).toBe('Neue Eingabe')
    expect(batch.map(entry => entry.protocolText).join('')).not.toContain('Unfinished current protocol')
    expect(store.doku).toBe(current)
    expect(store.protocolHistory).toBe(history)
    expect(mocks.data.get(DOKU_STORAGE_KEY)).toEqual(persistedProtocol)
    await expect(store.downloadProtocolAuditJsonl()).resolves.toBe('empty')
    expect(mocks.save).toHaveBeenCalledOnce()
    vi.resetModules()
    expect(await (await import('@/store/persistence')).loadProtocolAuditEntries()).toEqual([])
  })

  test('keeps new reset entries while a native export is waiting, and exports only fresh data next time', async () => {
    seed({ ...legacyEntry(), id: 'old' })
    let finish!: (result: { saved: boolean }) => void
    mocks.save.mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
    const store = useDokuStore()
    const download = store.downloadProtocolAuditJsonl()
    await flushPromises()
    expect(store.isProtocolAuditExporting).toBe(true)
    await expect(store.downloadProtocolAuditJsonl()).resolves.toBe('busy')
    store.doku.situation.setText('Captured during download')
    await store.autoResetProtocol()
    const before = await loadProtocolAuditEntries()
    expect(before).toHaveLength(2)
    finish({ saved: true })
    await expect(download).resolves.toBe('downloaded')
    expect(store.isProtocolAuditExporting).toBe(false)
    expect(await loadProtocolAuditEntries()).toEqual([before[1]])
    await store.downloadProtocolAuditJsonl()
    expect(exportedEntries(1).map(entry => entry.id)).toEqual([before[1].id])
    expect(await loadProtocolAuditEntries()).toEqual([])
  })

  test('queues cleanup behind an in-flight reset write', async () => {
    seed({ ...legacyEntry(), id: 'old' })
    let finishExport!: (result: { saved: boolean }) => void
    mocks.save.mockImplementationOnce(() => new Promise(resolve => { finishExport = resolve }))
    const store = useDokuStore()
    const download = store.downloadProtocolAuditJsonl()
    await flushPromises()
    let finishReset!: () => void
    mocks.set.mockImplementationOnce(async (key: string, value: unknown) => {
      await new Promise<void>(resolve => { finishReset = resolve })
      mocks.data.set(key, structuredClone(value))
    })
    store.doku.situation.setText('Concurrent reset')
    const reset = store.newProtocol()
    await flushPromises()
    finishExport({ saved: true })
    await flushPromises()
    finishReset()
    await reset
    await expect(download).resolves.toBe('downloaded')
    expect((await loadProtocolAuditEntries()).map(entry => entry.situation)).toEqual(['Concurrent reset'])
  })

  test('preserves migrated IDs on cancellation and retained records after reload', async () => {
    seed(legacyEntry(), { ...legacyEntry(), id: 'same' }, { ...legacyEntry(), id: 'same' })
    mocks.save.mockResolvedValueOnce({ saved: false })
    const store = useDokuStore()
    await expect(store.downloadProtocolAuditJsonl()).resolves.toBe('cancelled')
    const batch = exportedEntries()
    expect(new Set(batch.map(entry => entry.id)).size).toBe(3)
    expect(batch.every(entry => entry.id)).toBe(true)
    vi.resetModules()
    expect(await (await import('@/store/persistence')).loadProtocolAuditEntries()).toEqual(batch)
    await expect(store.downloadProtocolAuditJsonl()).resolves.toBe('downloaded')
    expect(exportedEntries(1)).toEqual(batch)
    expect(store.isProtocolAuditExporting).toBe(false)
  })

  test.each(['native', 'read', 'migration'])('retains the log and permits retry after %s failure', async failure => {
    seed(legacyEntry())
    const store = useDokuStore()
    if (failure === 'native') mocks.save.mockRejectedValueOnce(new Error('save failed'))
    if (failure === 'read') mocks.get.mockRejectedValueOnce(new Error('read failed'))
    if (failure === 'migration') mocks.set.mockRejectedValueOnce(new Error('migration failed'))
    await expect(store.downloadProtocolAuditJsonl()).rejects.toThrow('failed')
    expect(await loadProtocolAuditEntries()).toHaveLength(1)
    expect(store.isProtocolAuditExporting).toBe(false)
    if (failure !== 'native') expect(mocks.save).not.toHaveBeenCalled()
    await expect(store.downloadProtocolAuditJsonl()).resolves.toBe('downloaded')
    expect(await loadProtocolAuditEntries()).toEqual([])
  })

  test.each(['read', 'write'])('distinguishes cleanup %s failure and retains the exported batch for retry', async failure => {
    const entry = { ...legacyEntry(), id: 'retained' }
    seed(entry)
    mocks.save.mockImplementationOnce(async () => {
      if (failure === 'read') mocks.get.mockRejectedValueOnce(new Error('cleanup failed'))
      else mocks.set.mockRejectedValueOnce(new Error('cleanup failed'))
      return { saved: true }
    })
    const store = useDokuStore()
    await expect(store.downloadProtocolAuditJsonl()).resolves.toBe('cleanup-failed')
    expect(exportedEntries()).toEqual([entry])
    expect(await loadProtocolAuditEntries()).toEqual([entry])
    expect(store.isProtocolAuditExporting).toBe(false)
    await expect(store.downloadProtocolAuditJsonl()).resolves.toBe('downloaded')
    expect(exportedEntries(1)).toEqual([entry])
  })

  test('starts a browser download before cleanup, with UTF-8 MIME type and URL cleanup', async () => {
    mocks.platform = 'web'
    const entry = { ...legacyEntry(), id: 'browser' }
    seed(entry)
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.isConnected).toBe(true)
      expect(this.href).toBe('blob:debug-test')
      expect(this.download).toMatch(/^dokudongle-audit-.*\.jsonl$/)
      expect(mocks.data.get(DOKU_AUDIT_STORAGE_KEY)).toEqual([entry])
    })
    await expect(useDokuStore().downloadProtocolAuditJsonl()).resolves.toBe('downloaded')
    expect(click).toHaveBeenCalledOnce()
    const blob = mocks.createObjectURL.mock.calls[0][0] as NodeBlob
    expect(blob.type).toBe('application/x-ndjson;charset=utf-8')
    expect(await blob.text()).toBe(`${JSON.stringify(entry)}\n`)
    expect(await loadProtocolAuditEntries()).toEqual([])
    expect(document.querySelector('a[download]')).toBeNull()
    expect(mocks.revokeObjectURL).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1000)
    expect(mocks.revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:debug-test')
    expect(mocks.save).not.toHaveBeenCalled()
  })

  test('retains entries and cleans the URL when starting a browser download throws', async () => {
    mocks.platform = 'web'
    const entry = { ...legacyEntry(), id: 'browser' }
    seed(entry)
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => { throw new Error('download failed') })
    const store = useDokuStore()
    await expect(store.downloadProtocolAuditJsonl()).rejects.toThrow('download failed')
    expect(await loadProtocolAuditEntries()).toEqual([entry])
    expect(document.querySelector('a[download]')).toBeNull()
    vi.advanceTimersByTime(1000)
    expect(mocks.revokeObjectURL).toHaveBeenCalledOnce()
    expect(store.isProtocolAuditExporting).toBe(false)
  })

  test.each(['web', 'android'])('does not download an empty log on %s', async platform => {
    mocks.platform = platform
    await expect(useDokuStore().downloadProtocolAuditJsonl()).resolves.toBe('empty')
    expect(mocks.save).not.toHaveBeenCalled()
    expect(mocks.createObjectURL).not.toHaveBeenCalled()
    expect(mocks.set).not.toHaveBeenCalled()
  })
})
