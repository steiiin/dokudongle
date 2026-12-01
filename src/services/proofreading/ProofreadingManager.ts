import { reactive } from 'vue'
import { WorkerProofreadingEngine } from './WorkerProofreadingEngine'
import type { ProofreadingEngine, ProofreadingRequest, ProofreadingResult } from './types'

export class ProofreadingManager {
  readonly state = reactive({ status: 'idle' as 'idle' | 'loading' | 'ready' | 'error', error: '' })
  private engine?: ProofreadingEngine
  private loading?: Promise<void>
  private epoch = 0
  constructor(private readonly factory: () => ProofreadingEngine = () => new WorkerProofreadingEngine()) {}
  initialize(): Promise<void> {
    if (this.loading) return this.loading
    const epoch = this.epoch
    this.state.status = 'loading'
    this.state.error = ''
    this.engine = this.factory()
    this.loading = this.engine.initialize().then(() => {
      if (epoch === this.epoch) this.state.status = 'ready'
    }).catch(error => {
      if (epoch === this.epoch) { this.state.status = 'error'; this.state.error = String(error.message ?? error) }
      throw error
    })
    return this.loading
  }
  async check(request: ProofreadingRequest): Promise<ProofreadingResult> {
    const epoch = this.epoch
    await this.initialize()
    if (epoch !== this.epoch || !this.engine) throw new Error('Textprüfung beendet.')
    try { return await this.engine.check(request) }
    catch (error) {
      if (epoch === this.epoch) { this.state.status = 'error'; this.state.error = error instanceof Error ? error.message : String(error) }
      throw error
    }
  }
  dispose() {
    this.epoch++
    this.engine?.dispose()
    this.engine = undefined
    this.loading = undefined
    this.state.status = 'idle'
    this.state.error = ''
  }
}
export const proofreadingManager = new ProofreadingManager()
