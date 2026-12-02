import type { ProofreadingEngine, ProofreadingRequest, ProofreadingResult } from './types'
import type { WorkerRequest, WorkerResponse } from './lingotweaker.worker'

export type ProofreadingWorker = Pick<Worker, 'onmessage' | 'onerror' | 'onmessageerror' | 'postMessage' | 'terminate'>
export class WorkerProofreadingEngine implements ProofreadingEngine {
  private worker?: ProofreadingWorker
  private sequence = 0
  private initialization?: Promise<void>
  private disposed = false
  private pending = new Map<number, { resolve: (value: ProofreadingResult | undefined) => void; reject: (error: Error) => void; timer: ReturnType<typeof setTimeout> }>()
  constructor(private readonly createWorker: () => ProofreadingWorker = () =>
    new Worker(new URL('./lingotweaker.worker.ts', import.meta.url), { type: 'module' })) {}

  initialize(): Promise<void> {
    this.initialization ??= this.send({ operation: 'initialize' }).then(() => undefined)
    return this.initialization
  }
  async check(request: ProofreadingRequest): Promise<ProofreadingResult> {
    await this.initialize()
    const result = await this.send({ operation: 'check', request })
    if (!result) throw new Error('Die Textprüfung lieferte kein Ergebnis.')
    return result
  }
  dispose(): void { this.fail(new Error('Textprüfung beendet.')) }
  private fail(error: Error) {
    this.disposed = true
    this.worker?.terminate()
    this.worker = undefined
    for (const pending of this.pending.values()) { clearTimeout(pending.timer); pending.reject(error) }
    this.pending.clear()
  }
  private send(command: Omit<WorkerRequest, 'id'>): Promise<ProofreadingResult | undefined> {
    if (this.disposed) return Promise.reject(new Error('Textprüfung beendet.'))
    if (!this.worker) {
      try { this.worker = this.createWorker() }
      catch (error) { return Promise.reject(error) }
      this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const pending = this.pending.get(event.data.id)
        if (!pending) return
        clearTimeout(pending.timer)
        this.pending.delete(event.data.id)
        if (event.data.ok) pending.resolve(event.data.result)
        else pending.reject(new Error(event.data.error))
      }
      this.worker.onerror = () => this.fail(new Error('Die Textprüfung konnte nicht ausgeführt werden.'))
      this.worker.onmessageerror = () => this.fail(new Error('Ungültige Antwort der Textprüfung.'))
    }
    const id = ++this.sequence
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.fail(new Error('Die Textprüfung antwortet nicht. Bitte erneut laden.')), 60_000)
      this.pending.set(id, { resolve, reject, timer })
      try { this.worker!.postMessage({ ...command, id } satisfies WorkerRequest) }
      catch (error) { this.fail(error instanceof Error ? error : new Error(String(error))) }
    })
  }
}
