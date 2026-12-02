import init, { LtEngine } from 'lingotweaker-wasm'
import { adaptMatches } from './matches'
import type { EngineMatch, ProofreadingRequest, ProofreadingResult } from './types'

export interface WorkerRequest {
  id: number
  operation: 'initialize' | 'check'
  request?: ProofreadingRequest
}
export type WorkerResponse = { id: number; ok: true; result?: ProofreadingResult } | { id: number; ok: false; error: string }
interface Asset { url: string; uncompressedSha256: string }
let engine: LtEngine | undefined
let initialization: Promise<void> | undefined

async function loadAsset(asset: Asset): Promise<Uint8Array<ArrayBuffer>> {
  const response = await fetch(`${import.meta.env.BASE_URL}${asset.url}`)
  if (!response.ok) throw new Error(`Sprachdaten konnten nicht geladen werden (${response.status}).`)
  let bytes = new Uint8Array(await response.arrayBuffer())
  // Some servers already decoded Content-Encoding: gzip. Capacitor serves
  // the bundled opaque gzip files, so only decompress when the magic matches.
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  }
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  const hash = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('')
  if (hash !== asset.uncompressedSha256) throw new Error('Die Sprachdaten sind unvollständig. Bitte erneut laden.')
  return bytes
}

function initialize(): Promise<void> {
  initialization ??= (async () => {
    const response = await fetch(`${import.meta.env.BASE_URL}proofreading/manifest.json`, { cache: 'no-cache' })
    if (!response.ok) throw new Error('Das deutsche Sprachpaket fehlt.')
    const manifest = await response.json() as { version: string; language: string; pack: Asset; wasm: Asset }
    if (manifest.version !== '0.2.8' || manifest.language !== 'de-DE') throw new Error('Unpassende Version der Sprachdaten.')
    const [wasm, pack] = await Promise.all([loadAsset(manifest.wasm), loadAsset(manifest.pack)])
    await init({ module_or_path: wasm })
    engine = new LtEngine('de-DE', pack, JSON.stringify({
      variant: 'de-DE', today: new Date().toISOString(), picky: false,
      disabledCategories: ['STYLE', 'CORRESPONDENCE'], disabledRules: ['UPPERCASE_SENTENCE_START'],
    }))
    const failures = JSON.parse(engine.compile_failures_json()) as unknown[]
    if (failures.length) console.warn('LingoTweaker rules unavailable', failures)
  })()
  return initialization
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const message = event.data
  try {
    await initialize()
    let result: ProofreadingResult | undefined
    if (message.operation === 'check' && message.request) {
      result = { ...message.request, issues: message.request.segments.flatMap(segment => {
        const { matches } = JSON.parse(engine!.check_matches_json(segment.text)) as { matches: EngineMatch[] }
        return adaptMatches(segment, matches)
      }) }
    }
    self.postMessage({ id: message.id, ok: true, result } satisfies WorkerResponse)
  } catch (error) {
    self.postMessage({ id: message.id, ok: false, error: error instanceof Error ? error.message : String(error) } satisfies WorkerResponse)
  }
}
