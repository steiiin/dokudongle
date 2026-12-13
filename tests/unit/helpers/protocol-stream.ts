import type { ResponseStreamEvent } from 'openai/resources/responses/responses'

// Only the fields consumed by the checker are needed in these stream fixtures.
export const textEvent = (delta: string): ResponseStreamEvent => ({
  type: 'response.output_text.delta', delta,
}) as ResponseStreamEvent

export const completedEvent = (outputText = ''): ResponseStreamEvent => ({
  type: 'response.completed',
  response: { status: 'completed', output_text: outputText },
}) as ResponseStreamEvent

export async function* protocolStream(outputText: string): AsyncGenerator<ResponseStreamEvent> {
  const split = Math.floor(outputText.length / 2)
  yield textEvent(outputText.slice(0, split))
  yield textEvent(outputText.slice(split))
  yield completedEvent(outputText)
}

export const deferred = <T>() => {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej })
  return { promise, resolve, reject }
}
