import type OpenAI from 'openai'
import type { ResponseStreamEvent } from 'openai/resources/responses/responses'
import { PROTOCOL_CHECK_INSTRUCTIONS } from '@/services/protocol-check-prompt'
import { completedEvent, deferred, protocolStream, textEvent } from './helpers/protocol-stream'
import { webcrypto } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  ProtocolCheckError,
  ProtocolCheckService,
  type ProtocolCheckResult,
} from '@/services/protocol-check'

const validResult: ProtocolCheckResult = {
  status: 'warning',
  issues: [
    {
      type: 'contradiction',
      severity: 'high',
      confidence: 0.93,
      message: 'Die Angaben widersprechen sich.',
      evidence: ['Aussage A', 'Aussage B'],
      check: 'Angaben miteinander abgleichen.',
    },
    {
      type: 'context_gap',
      severity: 'medium',
      confidence: 0.7,
      message: 'Kontext fehlt.',
      evidence: ['Angabe A', 'Angabe B'],
      check: 'Einsatzkontext ergänzen.',
    },
  ],
}

const createService = (outputText: string) => {
  const create = vi.fn<(...args: any[]) => Promise<AsyncGenerator<ResponseStreamEvent>>>().mockImplementation(() => Promise.resolve(protocolStream(outputText)))
  const client = { responses: { create } } as unknown as Pick<OpenAI, 'responses'>
  return { service: new ProtocolCheckService(client), create }
}

describe('ProtocolCheckService', () => {
  beforeEach(() => {
    vi.stubGlobal('crypto', webcrypto)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  test.each([
    { status: 'ok', issues: [] },
    validResult,
  ])('reuses a completed $status check for identical text', async result => {
    const { service, create } = createService(JSON.stringify(result))

    expect(await service.getCachedResult('Protocol text')).toBeNull()
    await expect(service.checkProtocol('Protocol text')).resolves.toEqual(result)
    await expect(service.getCachedResult('Protocol text')).resolves.toEqual(result)
    await expect(service.checkProtocol('Protocol text')).resolves.toEqual(result)

    expect(create).toHaveBeenCalledOnce()
  })

  test.each(['Protocol text ', 'Protocol text\n', 'Changed protocol', 'Prötokoll 🩺'])(
    'checks changed text exactly as provided: %j', async changedText => {
      const { service, create } = createService(JSON.stringify(validResult))
      await service.checkProtocol('Protocol text')

      expect(await service.getCachedResult(changedText)).toBeNull()
      await service.checkProtocol(changedText)

      expect(create).toHaveBeenCalledTimes(2)
      expect(create.mock.calls.at(-1)?.[0].input[1].content[0].text).toBe(changedText)
      expect(await service.getCachedResult('Protocol text')).toBeNull()
      expect(await service.getCachedResult(changedText)).toEqual(validResult)
    },
  )

  test('shares pending requests for identical text', async () => {
    const { service, create } = createService('')
    let resolveCheck!: (response: AsyncGenerator<ResponseStreamEvent>) => void
    create.mockReturnValue(new Promise(resolve => { resolveCheck = resolve }))

    const first = service.checkProtocol('Protocol text')
    await vi.waitFor(() => expect(create).toHaveBeenCalledOnce())
    const second = service.checkProtocol('Protocol text')
    expect(await service.getCachedResult('Protocol text')).toBeNull()

    resolveCheck(protocolStream(JSON.stringify(validResult)))
    await expect(Promise.all([first, second])).resolves.toEqual([validResult, validResult])
    expect(create).toHaveBeenCalledOnce()
  })

  test('an older response cannot overwrite the latest completed check', async () => {
    const { service, create } = createService(JSON.stringify(validResult))
    let resolveOlder!: (response: AsyncGenerator<ResponseStreamEvent>) => void
    create.mockReturnValueOnce(new Promise(resolve => { resolveOlder = resolve }))

    const older = service.checkProtocol('Older text')
    await vi.waitFor(() => expect(create).toHaveBeenCalledOnce())
    await service.checkProtocol('Newer text')
    resolveOlder(protocolStream(JSON.stringify({ status: 'ok', issues: [] })))
    await older

    expect(await service.getCachedResult('Newer text')).toEqual(validResult)
    expect(await service.getCachedResult('Older text')).toBeNull()
  })

  test('retries a failed request for unchanged text', async () => {
    const { service, create } = createService(JSON.stringify(validResult))
    create.mockRejectedValueOnce(new Error('timeout'))

    await expect(service.checkProtocol('Protocol text')).rejects.toBeInstanceOf(ProtocolCheckError)
    expect(await service.getCachedResult('Protocol text')).toBeNull()
    await expect(service.checkProtocol('Protocol text')).resolves.toEqual(validResult)
    expect(create).toHaveBeenCalledTimes(2)
  })

  test('sends the protocol with the configured prompt and exact strict response schema', async () => {
    const { service, create } = createService(JSON.stringify({ status: 'ok', issues: [] }))

    await service.checkProtocol('Protocol text')

    expect(create).toHaveBeenCalledOnce()
    expect(create).toHaveBeenCalledWith({
      model: 'gpt-6.2-sol-healthcare',
      service_tier: 'default',
      stream: true,
      store: false,
      tools: [],
      reasoning: { effort: 'medium', mode: 'standard' },
      input: [
        { role: 'developer', content: [{ type: 'input_text', text: PROTOCOL_CHECK_INSTRUCTIONS }] },
        { role: 'user', content: [{ type: 'input_text', text: 'Protocol text' }] },
      ],
      text: {
        verbosity: 'medium',
        format: {
          type: 'json_schema',
          name: 'dd-check-v1',
          strict: true,
          schema: {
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
          },
        },
      },
    }, { signal: expect.any(AbortSignal), maxRetries: 0, timeout: 60_000 })
  })

  test('parses successful and multi-issue responses without changing issue order', async () => {
    const success = createService(JSON.stringify({ status: 'ok', issues: [] }))
    await expect(success.service.checkProtocol('Complete')).resolves.toEqual({ status: 'ok', issues: [] })

    const warning = createService(JSON.stringify(validResult))
    await expect(warning.service.checkProtocol('Warnings')).resolves.toEqual(validResult)
  })

  test.each([
    ['empty output', ''],
    ['whitespace output', '   '],
    ['malformed JSON', '{"status":'],
    ['missing fields', JSON.stringify({ status: 'ok' })],
    ['invalid status', JSON.stringify({ status: 'error', issues: [] })],
    ['invalid issue enum', JSON.stringify({
      ...validResult,
      issues: [{ ...validResult.issues[0], severity: 'critical' }],
    })],
    ['invalid evidence', JSON.stringify({
      ...validResult,
      issues: [{ ...validResult.issues[0], evidence: [42] }],
    })],
    ['additional result property', JSON.stringify({ status: 'ok', issues: [], detail: 'unexpected' })],
    ['additional issue property', JSON.stringify({
      ...validResult,
      issues: [{ ...validResult.issues[0], detail: 'unexpected' }],
    })],
  ])('rejects %s', async (_label, outputText) => {
    const { service, create } = createService(outputText)
    await expect(service.checkProtocol('Protocol')).rejects.toBeInstanceOf(ProtocolCheckError)
    expect(await service.getCachedResult('Protocol')).toBeNull()
    create.mockImplementation(() => Promise.resolve(protocolStream(JSON.stringify(validResult))))
    await expect(service.checkProtocol('Protocol')).resolves.toEqual(validResult)
    expect(create).toHaveBeenCalledTimes(2)
  })

  test('rejects non-finite confidence values after runtime validation', async () => {
    const create = vi.fn().mockImplementation(() => Promise.resolve(protocolStream(
      '{"status":"warning","issues":[{"type":"context_gap","severity":"low","confidence":1e400,"message":"Missing","evidence":["A","B"],"check":"Review"}]}',
    )))
    const client = { responses: { create } } as unknown as Pick<OpenAI, 'responses'>

    await expect(new ProtocolCheckService(client).checkProtocol('Protocol'))
      .rejects.toBeInstanceOf(ProtocolCheckError)
  })

  test('wraps request failures, including timeouts, without swallowing the cause', async () => {
    const timeout = new Error('Request timed out')
    const create = vi.fn().mockRejectedValue(timeout)
    const client = { responses: { create } } as unknown as Pick<OpenAI, 'responses'>
    const service = new ProtocolCheckService(client)

    try {
      await service.checkProtocol('Protocol')
      throw new Error('Expected checkProtocol to reject')
    }
    catch (error) {
      expect(error).toBeInstanceOf(ProtocolCheckError)
      expect((error as ProtocolCheckError).cause).toBe(timeout)
    }
  })

  test.each([
    ['negative confidence', { ...validResult, issues: [{ ...validResult.issues[0], confidence: -0.1 }] }],
    ['confidence above one', { ...validResult, issues: [{ ...validResult.issues[0], confidence: 1.1 }] }],
    ['one evidence excerpt', { ...validResult, issues: [{ ...validResult.issues[0], evidence: ['A'] }] }],
    ['no evidence excerpts', { ...validResult, issues: [{ ...validResult.issues[0], evidence: [] }] }],
    ['ok with issues', { ...validResult, status: 'ok' }],
    ['warning without issues', { status: 'warning', issues: [] }],
  ])('rejects %s without caching', async (_label, result) => {
    const { service } = createService(JSON.stringify(result))
    await expect(service.checkProtocol('Protocol')).rejects.toBeInstanceOf(ProtocolCheckError)
    expect(await service.getCachedResult('Protocol')).toBeNull()
  })

  test('shares progress, immediately informs late subscribers, and waits for completion', async () => {
    const { service, create } = createService('')
    const startOutput = deferred<void>()
    const finish = deferred<void>()
    create.mockImplementation(async () => (async function* () {
      await startOutput.promise
      yield textEvent(JSON.stringify(validResult))
      await finish.promise
      yield completedEvent(JSON.stringify(validResult))
    })())
    const firstProgress = vi.fn()
    const secondProgress = vi.fn()
    const lateProgress = vi.fn()
    const settled = vi.fn()
    const first = service.checkProtocol('Protocol', { onProgress: firstProgress }).then(settled)
    const second = service.checkProtocol('Protocol', { onProgress: secondProgress })
    await vi.waitFor(() => expect(secondProgress).toHaveBeenCalledWith('checking'))
    startOutput.resolve()
    await vi.waitFor(() => expect(firstProgress).toHaveBeenLastCalledWith('receiving'))
    expect(settled).not.toHaveBeenCalled()
    expect(await service.getCachedResult('Protocol')).toBeNull()
    const late = service.checkProtocol('Protocol', { onProgress: lateProgress })
    await vi.waitFor(() => expect(lateProgress).toHaveBeenCalledExactlyOnceWith('receiving'))
    finish.resolve()
    await Promise.all([first, second, late])
    expect(settled).toHaveBeenCalledWith(validResult)
    expect(firstProgress.mock.calls).toEqual([['checking'], ['receiving']])
    expect(secondProgress.mock.calls).toEqual([['checking'], ['receiving']])
    expect(create).toHaveBeenCalledOnce()
    await service.checkProtocol('Other protocol')
    expect(firstProgress).toHaveBeenCalledTimes(2)
    expect(lateProgress).toHaveBeenCalledOnce()
  })

  test.each([
    { type: 'response.failed', response: { status: 'failed', error: { code: 'server_error', message: 'Failure' } } },
    { type: 'response.incomplete', response: { status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' } } },
    { type: 'response.refusal.delta', delta: 'Refused' },
    { type: 'response.refusal.done', refusal: 'Refused' },
    { type: 'error', code: 'server_error', message: 'Failure' },
  ])('rejects $type even after valid JSON, preserves details, and permits retry', async event => {
    const { service, create } = createService(JSON.stringify(validResult))
    const closed = vi.fn()
    create.mockImplementationOnce(async () => (async function* () {
      try {
        yield textEvent(JSON.stringify(validResult))
        yield event as ResponseStreamEvent
        yield completedEvent()
      } finally { closed() }
    })())
    const progress = vi.fn()
    await expect(service.checkProtocol('Protocol', { onProgress: progress })).rejects.toMatchObject({
      name: 'ProtocolCheckError', cause: event,
    })
    expect(closed).toHaveBeenCalledOnce()
    expect(await service.getCachedResult('Protocol')).toBeNull()
    const count = progress.mock.calls.length
    await expect(service.checkProtocol('Protocol')).resolves.toEqual(validResult)
    expect(progress).toHaveBeenCalledTimes(count)
  })

  test.each(['missing completion', 'connection lost'])('rejects %s after output', async failure => {
    const { service, create } = createService('')
    const connectionError = new Error('Connection lost')
    create.mockImplementationOnce(async () => (async function* () {
      yield textEvent(JSON.stringify(validResult))
      if (failure === 'connection lost') throw connectionError
    })())
    await expect(service.checkProtocol('Protocol')).rejects.toMatchObject({
      name: 'ProtocolCheckError',
      cause: failure === 'connection lost' ? connectionError : expect.any(Error),
    })
    expect(await service.getCachedResult('Protocol')).toBeNull()
  })

  test.each(['connection', 'stream', 'silent stream'])('aborts a stalled %s after 60 seconds and releases resources', async stage => {
    vi.useFakeTimers()
    const { service, create } = createService(JSON.stringify(validResult))
    const closed = vi.fn()
    let signal!: AbortSignal
    create.mockImplementationOnce(async (_payload, options) => {
      signal = options.signal
      const aborted = new Promise<never>((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason), { once: true })
      })
      if (stage === 'connection') return aborted
      return (async function* () {
        try {
          yield textEvent('{')
          if (stage === 'silent stream') await aborted.catch(() => undefined)
          else await aborted
        } finally { closed() }
      })()
    })
    const failure = expect(service.checkProtocol('Protocol')).rejects.toMatchObject({
      name: 'ProtocolCheckError', cause: expect.objectContaining({ message: 'The protocol check timed out.' }),
    })
    await vi.waitFor(() => expect(create).toHaveBeenCalledOnce())
    await vi.advanceTimersByTimeAsync(60_000)
    await failure
    expect(signal.aborted).toBe(true)
    if (stage !== 'connection') expect(closed).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(0)
    expect(await service.getCachedResult('Protocol')).toBeNull()
    await expect(service.checkProtocol('Protocol')).resolves.toEqual(validResult)
    expect(create).toHaveBeenCalledTimes(2)
  })

  test('cleans up the request signal and deadline on success', async () => {
    vi.useFakeTimers()
    const { service, create } = createService(JSON.stringify(validResult))
    await service.checkProtocol('Protocol')
    expect(create.mock.calls[0][1].signal.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })

})
