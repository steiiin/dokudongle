import OpenAI from 'openai'
import type { ResponseCreateParamsStreaming } from 'openai/resources/responses/responses'
import { PROTOCOL_CHECK_INSTRUCTIONS } from './protocol-check-prompt'

export type ProtocolCheckProgress = 'checking' | 'receiving'

export interface ProtocolCheckOptions {
  onProgress?: (phase: ProtocolCheckProgress) => void
}

interface PendingCheck {
  promise: Promise<ProtocolCheckResult>
  phase: ProtocolCheckProgress
  listeners: Set<NonNullable<ProtocolCheckOptions['onProgress']>>
}

// Die installierten SDK-Typen enthalten den unterstützten Standardmodus noch nicht.
type ProtocolCheckRequest = ResponseCreateParamsStreaming & {
  reasoning: NonNullable<ResponseCreateParamsStreaming['reasoning']> & { mode: 'standard' }
}

export type ProtocolCheckStatus = 'ok' | 'warning'

export type ProtocolCheckIssueType =
  | 'contradiction'
  | 'possible_default_value'
  | 'context_gap'
  | 'incomplete_protocol'

export type ProtocolCheckIssueSeverity = 'low' | 'medium' | 'high'

export interface ProtocolCheckIssue {
  type: ProtocolCheckIssueType
  severity: ProtocolCheckIssueSeverity
  confidence: number
  message: string
  evidence: string[]
  check: string
}

export interface ProtocolCheckResult {
  status: ProtocolCheckStatus
  issues: ProtocolCheckIssue[]
}

const PROTOCOL_CHECK_TIMEOUT_MS = 60_000

const PROTOCOL_CHECK_SCHEMA = {
  type: 'object',
  properties: {
    status: {
      type: 'string',
      enum: ['ok', 'warning'],
    },
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: [
              'contradiction',
              'possible_default_value',
              'context_gap',
              'incomplete_protocol',
            ],
          },
          severity: {
            type: 'string',
            enum: ['low', 'medium', 'high'],
          },
          confidence: {
            type: 'number',
            minimum: 0,
            maximum: 1,
          },
          message: {
            type: 'string',
          },
          evidence: {
            type: 'array',
            minItems: 2,
            items: {
              type: 'string',
            },
          },
          check: {
            type: 'string',
          },
        },
        required: ['type', 'severity', 'confidence', 'message', 'evidence', 'check'],
        additionalProperties: false,
      },
    },
  },
  required: ['status', 'issues'],
  additionalProperties: false,
} as const

const PROTOCOL_CHECK_RESPONSE_FORMAT = {
  type: 'json_schema',
  name: 'dd-check-v1',
  strict: true,
  schema: PROTOCOL_CHECK_SCHEMA,
} as const

const ISSUE_TYPES: ReadonlySet<string> = new Set([
  'contradiction',
  'possible_default_value',
  'context_gap',
  'incomplete_protocol',
])

const ISSUE_SEVERITIES: ReadonlySet<string> = new Set(['low', 'medium', 'high'])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const hasExactKeys = (value: Record<string, unknown>, expectedKeys: string[]): boolean => {
  const keys = Object.keys(value)
  return keys.length === expectedKeys.length && expectedKeys.every((key) => keys.includes(key))
}

const isProtocolCheckIssue = (value: unknown): value is ProtocolCheckIssue => {
  if (!isRecord(value) || !hasExactKeys(value, [
    'type',
    'severity',
    'confidence',
    'message',
    'evidence',
    'check',
  ])) {
    return false
  }

  return typeof value.type === 'string'
    && ISSUE_TYPES.has(value.type)
    && typeof value.severity === 'string'
    && ISSUE_SEVERITIES.has(value.severity)
    && typeof value.confidence === 'number'
    && Number.isFinite(value.confidence)
    && value.confidence >= 0 && value.confidence <= 1
    && typeof value.message === 'string'
    && Array.isArray(value.evidence)
    && value.evidence.length >= 2
    && value.evidence.every((item) => typeof item === 'string')
    && typeof value.check === 'string'
}

const isProtocolCheckResult = (value: unknown): value is ProtocolCheckResult => {
  if (!isRecord(value) || !hasExactKeys(value, ['status', 'issues'])) {
    return false
  }

  return (value.status === 'ok' || value.status === 'warning')
    && Array.isArray(value.issues)
    && value.issues.every(isProtocolCheckIssue)
    && (value.status === 'ok' ? value.issues.length === 0 : value.issues.length > 0)
}

export class ProtocolCheckError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ProtocolCheckError'
  }
}

export class ProtocolCheckService {
  private client?: Pick<OpenAI, 'responses'>
  private cachedCheck?: { hash: string; result: ProtocolCheckResult; requestId: number }
  private pendingChecks = new Map<string, PendingCheck>()
  private nextRequestId = 0

  constructor(client?: Pick<OpenAI, 'responses'>) {
    this.client = client
  }

  async checkProtocol(protocolText: string, options: ProtocolCheckOptions = {}): Promise<ProtocolCheckResult> {
    const requestId = ++this.nextRequestId
    const hash = await this.hashProtocol(protocolText)

    if (this.cachedCheck?.hash === hash) return this.cachedCheck.result

    let pending = this.pendingChecks.get(hash)
    if (!pending) {
      const listeners: PendingCheck['listeners'] = new Set()
      const entry: PendingCheck = {
        phase: 'checking',
        listeners,
        // Erst nach Registrierung aller Zustände mit der Anfrage beginnen.
        promise: Promise.resolve().then(() => this.requestProtocolCheck(protocolText, phase => {
          if (entry.phase === phase) return
          entry.phase = phase
          for (const listener of listeners) listener(phase)
        })).then(result => {
          // Eine langsamere, ältere Prüfung darf kein neueres abgeschlossenes Ergebnis ersetzen.
          if (!this.cachedCheck || requestId > this.cachedCheck.requestId) {
            this.cachedCheck = { hash, result, requestId }
          }
          return result
        }).finally(() => {
          listeners.clear()
          this.pendingChecks.delete(hash)
        }),
      }
      pending = entry
      this.pendingChecks.set(hash, pending)
    }

    if (options.onProgress) {
      pending.listeners.add(options.onProgress)
      options.onProgress(pending.phase)
    }
    return pending.promise
  }

  async getCachedResult(protocolText: string): Promise<ProtocolCheckResult | null> {
    const hash = await this.hashProtocol(protocolText)
    return this.cachedCheck?.hash === hash ? this.cachedCheck.result : null
  }

  private async hashProtocol(protocolText: string): Promise<string> {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(protocolText))
    return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
  }

  private async requestProtocolCheck(
    protocolText: string,
    onProgress: NonNullable<ProtocolCheckOptions['onProgress']>,
  ): Promise<ProtocolCheckResult> {
    let responseText: string

    try {
      responseText = await this.callAI({
        model: 'gpt-6.2-sol-healthcare',
        service_tier: 'default',
        input: [
          { role: 'developer', content: [{ type: 'input_text', text: PROTOCOL_CHECK_INSTRUCTIONS }] },
          { role: 'user', content: [{ type: 'input_text', text: protocolText }] },
        ],
        text: { format: PROTOCOL_CHECK_RESPONSE_FORMAT, verbosity: 'medium' },
        reasoning: { effort: 'medium', mode: 'standard' },
        tools: [],
        stream: true,
        store: false,
      }, onProgress)
    }
    catch (error) {
      throw new ProtocolCheckError('The protocol check request failed.', { cause: error })
    }

    if (responseText.trim().length === 0) {
      throw new ProtocolCheckError('The protocol check returned an empty response.')
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(responseText)
    }
    catch (error) {
      throw new ProtocolCheckError('The protocol check returned invalid JSON.', { cause: error })
    }

    if (!isProtocolCheckResult(parsed)) {
      throw new ProtocolCheckError('The protocol check response does not match the expected schema.')
    }

    return parsed
  }

  private async callAI(
    payload: ProtocolCheckRequest,
    onProgress: NonNullable<ProtocolCheckOptions['onProgress']>,
  ): Promise<string> {
    const controller = new AbortController()
    // Der SDK-Timeout endet beim Empfang der Header; diese Frist umfasst auch den Stream.
    const timer = setTimeout(() => controller.abort(new Error('The protocol check timed out.')), PROTOCOL_CHECK_TIMEOUT_MS)
    let output = ''
    try {
      const stream = await this.getClient().responses.create(payload, {
        signal: controller.signal,
        maxRetries: 0,
        timeout: PROTOCOL_CHECK_TIMEOUT_MS,
      })
      for await (const event of stream) {
        switch (event.type) {
          case 'response.output_text.delta':
            output += event.delta
            onProgress('receiving')
            break
          case 'response.completed':
            if (event.response.status !== 'completed') throw event.response
            return output
          case 'response.refusal.delta':
          case 'response.refusal.done':
          case 'response.failed':
          case 'response.incomplete':
          case 'error':
            throw event
        }
      }
      controller.signal.throwIfAborted()
      throw new Error('The protocol check stream ended without completion.')
    }
    catch (error) {
      // Das SDK kann einen Abbruch als leeres Stream-Ende oder generischen Fehler melden.
      if (controller.signal.aborted) throw controller.signal.reason
      throw error
    }
    finally {
      clearTimeout(timer)
      controller.abort()
    }
  }

  private getClient(): Pick<OpenAI, 'responses'> {
    if (!this.client) {
      this.client = new OpenAI({
        apiKey: import.meta.env.VITE_OPENAI_API_KEY,
        dangerouslyAllowBrowser: true,
        timeout: PROTOCOL_CHECK_TIMEOUT_MS,
        maxRetries: 0,
      })
    }

    return this.client
  }
}

const protocolCheckService = new ProtocolCheckService()

export default protocolCheckService
