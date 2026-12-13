import { IonButton } from '@ionic/vue'
import { shallowMount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import DodoProtocolCheckModal from '@/components/protocol/DodoProtocolCheckModal.vue'
import type { ProtocolCheckResult } from '@/services/protocol-check'

const result: ProtocolCheckResult = {
  status: 'warning',
  issues: [
    {
      type: 'contradiction',
      severity: 'high',
      confidence: 0.91,
      message: 'Erste Auffälligkeit',
      evidence: ['Beleg A', 'Beleg B'],
      check: 'Erste Prüfung',
    },
    {
      type: 'context_gap',
      severity: 'medium',
      confidence: 0.65,
      message: 'Zweite Auffälligkeit',
      evidence: [],
      check: 'Zweite Prüfung',
    },
  ],
}

const mountModal = (overrides: Record<string, unknown> = {}) => shallowMount(DodoProtocolCheckModal, {
  props: {
    isOpen: true,
    isChecking: false,
    result,
    checkError: false,
    ...overrides,
  },
  global: {
    renderStubDefaultSlot: true,
  },
})

describe('DodoProtocolCheckModal', () => {
  test('renders issue details in API order', () => {
    const wrapper = mountModal()
    const text = wrapper.text()

    expect(text).toContain('Widerspruch')
    expect(text).toContain('Kontextlücke')
    expect(text).toContain('0.91')
    expect(text).toContain('Beleg A')
    expect(text).toContain('Beleg B')
    expect(text).toContain('Erste Prüfung')
    expect(text.indexOf('Erste Auffälligkeit')).toBeLessThan(text.indexOf('Zweite Auffälligkeit'))
  })

  test('offers an explicit send-anyway action only for a send flow', async () => {
    const manual = mountModal()
    expect(manual.text()).not.toContain('Trotzdem senden')

    const sendFlow = mountModal({ allowSendAnyway: true })
    const sendAnyway = sendFlow.findAllComponents(IonButton)
      .find(button => button.text().includes('Trotzdem senden'))

    expect(sendAnyway).toBeDefined()
    await sendAnyway!.trigger('click')
    expect(sendFlow.emitted('send-anyway')).toHaveLength(1)
  })

  test('blocks close and send actions during a check, then allows dismissal', async () => {
    const wrapper = mountModal({ isChecking: true, allowSendAnyway: true })
    const close = wrapper.findAllComponents(IonButton).find(button => button.attributes('aria-label') === 'Schließen')!
    expect(close.props('disabled')).toBe(true)
    expect(wrapper.text()).not.toContain('Trotzdem senden')
    await close.trigger('click')
    expect(wrapper.emitted('close')).toBeUndefined()
    await wrapper.setProps({ isChecking: false })
    await close.trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  test('offers retry, close, and send-anyway after a send-time check error', () => {
    const wrapper = mountModal({
      result: null,
      checkError: true,
      errorMessage: 'Keine Verbindung',
      allowSendAnyway: true,
    })

    expect(wrapper.text()).toContain('Keine Verbindung')
    expect(wrapper.find('[aria-label="Schließen"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Erneut prüfen')
    expect(wrapper.text()).toContain('Trotzdem senden')
  })

  test('shows phase labels without exposing findings before completion', async () => {
    const wrapper = mountModal({ isChecking: true })
    expect(wrapper.text()).toContain('Protokoll wird geprüft …')
    expect(wrapper.text()).not.toContain('Erste Auffälligkeit')
    await wrapper.setProps({ progress: 'receiving' })
    expect(wrapper.text()).toContain('Prüfergebnis wird empfangen …')
    expect(wrapper.text()).not.toContain('Erste Auffälligkeit')
    await wrapper.setProps({ isChecking: false })
    expect(wrapper.text()).toContain('Erste Auffälligkeit')
    expect(wrapper.text()).not.toContain('Prüfergebnis wird empfangen …')
  })

})
