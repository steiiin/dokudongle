import { createApp, defineComponent, h, ref } from 'vue'
import { IonicVue, IonApp, IonContent } from '@ionic/vue'
import OpenAI from 'openai'
import { ProtocolCheckService, type ProtocolCheckProgress, type ProtocolCheckResult } from '../../../src/services/protocol-check'
import DodoProtocolCheckModal from '../../../src/components/protocol/DodoProtocolCheckModal.vue'
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'

// Real SDK decoding and modal rendering, with synthetic SSE bytes and no network/API key.
const result: ProtocolCheckResult = {
  status: 'warning',
  issues: [{
    type: 'contradiction', severity: 'high', confidence: 0.95,
    message: 'Bauchschmerzen und schmerzfreier Befund zum selben Zeitpunkt.',
    evidence: ['Weiterhin Bauchschmerzen', 'Abdomen schmerzfrei'],
    check: 'Müssen die Angaben angepasst werden?',
  }],
}
const text = JSON.stringify(result)
const split = text.indexOf('Müssen') + 2
let streamController: ReadableStreamDefaultController<Uint8Array>
const emit = (event: unknown) => {
  const bytes = new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`)
  // Exercise the SDK's incremental UTF-8/SSE decoder with single-byte chunks.
  for (const byte of bytes) streamController.enqueue(new Uint8Array([byte]))
}
const client = new OpenAI({
  apiKey: 'synthetic-test-key', dangerouslyAllowBrowser: true,
  fetch: async () => new Response(new ReadableStream<Uint8Array>({
    start(controller) { streamController = controller },
  }), { headers: { 'Content-Type': 'text/event-stream' } }),
})

createApp(defineComponent({
  setup() {
    const service = new ProtocolCheckService(client)
    const progress = ref<ProtocolCheckProgress>('checking')
    const checking = ref(false)
    const open = ref(false)
    const error = ref(false)
    const checked = ref<ProtocolCheckResult | null>(null)
    const start = async () => {
      checking.value = true
      open.value = true
      error.value = false
      checked.value = null
      progress.value = 'checking'
      try {
        checked.value = await service.checkProtocol('Synthetisches Testprotokoll: weiterhin Bauchschmerzen; Abdomen schmerzfrei.', {
          onProgress: phase => { progress.value = phase },
        })
      } catch { error.value = true }
      finally { checking.value = false }
    }
    const button = (id: string, action: () => void) => h('button', { id, onClick: action }, id)
    return () => h(IonApp, {}, () => [
      h(IonContent, {}, () => [
        button('start', start),
        button('first', () => emit({ type: 'response.output_text.delta', delta: text.slice(0, split) })),
        button('rest', () => emit({ type: 'response.output_text.delta', delta: text.slice(split) })),
        button('complete', () => {
          emit({ type: 'response.completed', response: { status: 'completed', output_text: text } })
          streamController.close()
        }),
        button('disconnect', () => streamController.close()),
        button('refuse', () => emit({ type: 'response.refusal.delta', delta: 'Refused' })),
      ]),
      h(DodoProtocolCheckModal, {
        isOpen: open.value, isChecking: checking.value, progress: progress.value,
        result: checked.value, checkError: error.value,
        onRetry: start, onClose: () => { open.value = false },
      }),
    ])
  },
})).use(IonicVue, { mode: 'md' }).mount('#app')
