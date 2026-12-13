import { completedEvent, deferred, protocolStream, textEvent } from './helpers/protocol-stream'
import { IonButton, IonFabButton, IonPopover, IonSpinner } from '@ionic/vue'
import { flushPromises, shallowMount } from '@vue/test-utils'
import type OpenAI from 'openai'
import { webcrypto } from 'node:crypto'
import { reactive, watch } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import DodoProtocolCheckModal from '@/components/protocol/DodoProtocolCheckModal.vue'
import DodoSendAction from '@/components/dongle/DodoSendAction.vue'
import { ProtocolCheckService, type ProtocolCheckOptions, type ProtocolCheckResult } from '@/services/protocol-check'
import TabPagePreview from '@/views/TabPagePreview.vue'
import type { OutputGroupText } from '@/utils/separated-output'

const mocks = vi.hoisted(() => ({
  getNetworkStatus: vi.fn(),
  checkProtocol: vi.fn(),
  getCachedResult: vi.fn(),
  connectDongle: vi.fn(),
  newProtocol: vi.fn(),
  sendProtocol: vi.fn(),
  scrollToTop: vi.fn(),
  createAlert: vi.fn(),
  store: {
    separatedOutputEnabled: false,
    outputRevision: 'revision-1',
    outputGroups: [] as OutputGroupText[],
    sentOutputGroupIds: [] as string[],
    effectiveProtocolText: 'Generated protocol text',
    doku: { identity: 1 },
    isProtocolChanging: false,
    isDongleConnected: true,
    isDongleConnecting: false,
    connection: {
      isConnected: true,
      isTransmitting: false,
      lastError: null as string | null,
    },
  },
}))

vi.mock('@capacitor/network', () => ({
  Network: {
    getStatus: mocks.getNetworkStatus,
  },
}))

vi.mock('@ionic/core', () => ({
  alertController: {
    create: mocks.createAlert,
  },
}))

vi.mock('@/services/protocol-check', async importOriginal => ({
  ...await importOriginal<typeof import('@/services/protocol-check')>(),
  default: {
    checkProtocol: mocks.checkProtocol,
    getCachedResult: mocks.getCachedResult,
  },
}))

vi.mock('@/store/doku', () => ({
  useDokuStore: () => Object.assign(reactive(mocks.store), {
    connectDongle: mocks.connectDongle,
    newProtocol: mocks.newProtocol,
    sendProtocol: mocks.sendProtocol,
  }),
}))

vi.mock('@/utils/input', () => ({
  tryScrollingToTop: mocks.scrollToTop,
}))

const cleanResult: ProtocolCheckResult = { status: 'ok', issues: [] }
const findingResult: ProtocolCheckResult = {
  status: 'warning',
  issues: [{
    type: 'context_gap',
    severity: 'medium',
    confidence: 0.8,
    message: 'Kontext fehlt.',
    evidence: ['Unklare Angabe', 'Weitere Angabe'],
    check: 'Kontext ergänzen.',
  }],
}

const mountAction = () => shallowMount(DodoSendAction, {
  global: {
    renderStubDefaultSlot: true,
  },
})

const sendButton = (wrapper: ReturnType<typeof mountAction>) => {
  const button = wrapper.findAllComponents(IonButton)
    .find(candidate => candidate.text().includes('Senden'))
  if (!button) throw new Error('Send button not found')
  return button
}

const connectButton = (wrapper: ReturnType<typeof mountAction>) => {
  const button = wrapper.findAllComponents(IonButton)
    .find(candidate => candidate.text().includes('Verbinden'))
  if (!button) throw new Error('Connect button not found')
  return button
}

const modal = (wrapper: ReturnType<typeof mountAction>) =>
  wrapper.getComponent(DodoProtocolCheckModal)

const useRealCheckCache = (result: ProtocolCheckResult) => {
  const create = vi.fn().mockImplementation(() => Promise.resolve(protocolStream(JSON.stringify(result))))
  const client = { responses: { create } } as unknown as Pick<OpenAI, 'responses'>
  const service = new ProtocolCheckService(client)
  mocks.checkProtocol.mockImplementation((text, options) => service.checkProtocol(text, options))
  mocks.getCachedResult.mockImplementation(text => service.getCachedResult(text))
  return { service, create }
}

describe('DodoSendAction protocol check', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.stubGlobal('crypto', webcrypto)
    mocks.store.effectiveProtocolText = 'Generated protocol text'
    mocks.store.separatedOutputEnabled = false
    mocks.store.outputRevision = 'revision-1'
    mocks.store.sentOutputGroupIds = []
    mocks.store.outputGroups = [
      { id: 'anamnesis', name: 'ANAMNESE', blocks: ['situation'], text: 'Edited anamnesis' },
      { id: 'course', name: 'VERLAUF', blocks: ['course'], text: 'Edited course' },
      { id: 'empty', name: 'EMPTY', blocks: [], text: '' },
    ]
    mocks.store.doku = { identity: 1 }
    mocks.store.isDongleConnected = true
    mocks.store.isDongleConnecting = false
    mocks.store.connection.isConnected = true
    mocks.store.connection.isTransmitting = false
    mocks.store.connection.lastError = null
    mocks.getNetworkStatus.mockResolvedValue({ connected: true, connectionType: 'wifi' })
    mocks.checkProtocol.mockResolvedValue(cleanResult)
    mocks.getCachedResult.mockResolvedValue(null)
    mocks.sendProtocol.mockResolvedValue(true)
    mocks.scrollToTop.mockResolvedValue(undefined)
    mocks.connectDongle.mockResolvedValue(undefined)
    mocks.createAlert.mockResolvedValue({
      present: vi.fn().mockResolvedValue(undefined),
      onDidDismiss: vi.fn().mockResolvedValue({ role: 'confirm' }),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('explains history in reset confirmation and reports failed resets', async () => {
    mocks.newProtocol.mockRejectedValueOnce(new Error('storage unavailable'))
    const wrapper = shallowMount(DodoSendAction, {
      props: { showReset: true }, global: { renderStubDefaultSlot: true },
    })
    await wrapper.findAllComponents(IonButton).find(button => button.text() === 'Neu')!.trigger('click')
    expect(mocks.createAlert).toHaveBeenCalledWith(expect.objectContaining({
      message: expect.stringContaining('Protokolle wiederherstellen'),
    }))
    const confirm = mocks.createAlert.mock.calls[0][0].buttons.find((button: { text: string }) => button.text === 'Ja')
    await confirm.handler()
    expect(mocks.newProtocol).toHaveBeenCalledOnce()
    expect(mocks.createAlert).toHaveBeenLastCalledWith(expect.objectContaining({
      header: 'Zurücksetzen fehlgeschlagen', message: expect.stringContaining('Eingaben bleiben erhalten'),
    }))
  })

  test('reuses a manual check across preview and send components, even offline', async () => {
    const { create } = useRealCheckCache(cleanResult)
    const preview = shallowMount(TabPagePreview, { global: { renderStubDefaultSlot: true } })
    await preview.getComponent(IonFabButton).trigger('click')
    await vi.waitFor(() => expect(preview.getComponent(DodoProtocolCheckModal).props('result')).toEqual(cleanResult))
    preview.getComponent(DodoProtocolCheckModal).vm.$emit('close')

    mocks.getNetworkStatus.mockResolvedValue({ connected: false, connectionType: 'none' })
    const wrapper = mountAction()
    const openedModal = vi.fn()
    const stopWatching = watch(() => modal(wrapper).props('isOpen'), openedModal, { flush: 'sync' })
    await sendButton(wrapper).trigger('click')
    await vi.waitFor(() => expect(mocks.sendProtocol).toHaveBeenCalledOnce())

    expect(create).toHaveBeenCalledOnce()
    expect(mocks.checkProtocol).toHaveBeenCalledOnce()
    expect(mocks.getNetworkStatus).not.toHaveBeenCalled()
    expect(modal(wrapper).props('isOpen')).toBe(false)
    expect(openedModal).not.toHaveBeenCalled()
    stopWatching()
  })

  test('checks and caches the text captured before asynchronous work', async () => {
    const { service, create } = useRealCheckCache(findingResult)
    let resolveNetwork!: (status: { connected: boolean }) => void
    mocks.getNetworkStatus.mockReturnValue(new Promise(resolve => { resolveNetwork = resolve }))
    const originalText = mocks.store.effectiveProtocolText
    const wrapper = mountAction()

    await sendButton(wrapper).trigger('click')
    await vi.waitFor(() => expect(mocks.getNetworkStatus).toHaveBeenCalledOnce())
    reactive(mocks.store).effectiveProtocolText = 'Edited while checking'
    resolveNetwork({ connected: true })
    await vi.waitFor(() => expect(mocks.createAlert).toHaveBeenCalledWith(expect.objectContaining({ header: 'Protokoll geändert' })))
    expect(mocks.sendProtocol).not.toHaveBeenCalled()
    expect(modal(wrapper).props('result')).toBeNull()

    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      input: expect.arrayContaining([{ role: 'user', content: [{ type: 'input_text', text: originalText }] }]),
    }), expect.objectContaining({ signal: expect.any(AbortSignal) }))
    expect(await service.getCachedResult(originalText)).toEqual(findingResult)
    expect(await service.getCachedResult(mocks.store.effectiveProtocolText)).toBeNull()
  })

  test('checks and transmits the edited text snapshot', async () => {
    mocks.store.effectiveProtocolText = 'Manually edited protocol'
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await flushPromises()
    expect(mocks.checkProtocol).toHaveBeenCalledWith('Manually edited protocol', { onProgress: expect.any(Function) })
    expect(mocks.sendProtocol).toHaveBeenCalledExactlyOnceWith('Manually edited protocol')
  })

  test('rejects a new protocol with the same text while checking', async () => {
    let finish!: (value: ProtocolCheckResult) => void
    mocks.checkProtocol.mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await flushPromises()
    reactive(mocks.store).doku = { identity: 2 }
    finish(cleanResult)
    await flushPromises()
    expect(mocks.sendProtocol).not.toHaveBeenCalled()
    expect(mocks.createAlert).toHaveBeenCalledWith(expect.objectContaining({ header: 'Protokoll geändert' }))
  })

  test('does not check or send an empty draft', async () => {
    mocks.store.effectiveProtocolText = ' \n '
    const wrapper = mountAction()
    expect(sendButton(wrapper).props('disabled')).toBe(true)
    await sendButton(wrapper).trigger('click')
    expect(mocks.checkProtocol).not.toHaveBeenCalled()
    expect(mocks.sendProtocol).not.toHaveBeenCalled()
  })

  test('reuses a clean result on repeated sends and checks again after text changes', async () => {
    const { create } = useRealCheckCache(cleanResult)
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await vi.waitFor(() => expect(mocks.sendProtocol).toHaveBeenCalledOnce())

    await sendButton(wrapper).trigger('click')
    await vi.waitFor(() => expect(mocks.sendProtocol).toHaveBeenCalledTimes(2))
    expect(create).toHaveBeenCalledOnce()
    expect(mocks.getNetworkStatus).toHaveBeenCalledOnce()

    reactive(mocks.store).effectiveProtocolText += ' '
    await sendButton(wrapper).trigger('click')
    await vi.waitFor(() => expect(mocks.sendProtocol).toHaveBeenCalledTimes(3))
    expect(create).toHaveBeenCalledTimes(2)
    expect(mocks.getNetworkStatus).toHaveBeenCalledTimes(2)
  })

  test('requires confirmation for cached findings on every send', async () => {
    const { service, create } = useRealCheckCache(findingResult)
    await service.checkProtocol(mocks.store.effectiveProtocolText)
    const wrapper = mountAction()

    for (let sendCount = 1; sendCount <= 2; sendCount++) {
      await sendButton(wrapper).trigger('click')
      await vi.waitFor(() => expect(modal(wrapper).props()).toMatchObject({
        isOpen: true,
        isChecking: false,
        result: findingResult,
      }))
      expect(mocks.sendProtocol).toHaveBeenCalledTimes(sendCount - 1)
      modal(wrapper).vm.$emit('send-anyway')
      await flushPromises()
      expect(mocks.sendProtocol).toHaveBeenCalledTimes(sendCount)
    }

    expect(create).toHaveBeenCalledOnce()
    expect(mocks.checkProtocol).not.toHaveBeenCalled()
    expect(mocks.getNetworkStatus).not.toHaveBeenCalled()
  })

  test('checks the current protocol and automatically sends when no issues are found', async () => {
    const wrapper = mountAction()

    await sendButton(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.getNetworkStatus).toHaveBeenCalledOnce()
    expect(mocks.checkProtocol).toHaveBeenCalledOnce()
    expect(mocks.checkProtocol).toHaveBeenCalledWith('Generated protocol text', { onProgress: expect.any(Function) })
    expect(mocks.sendProtocol).toHaveBeenCalledOnce()
    expect(mocks.scrollToTop).toHaveBeenCalledOnce()
  })

  test('replaces sending with a white connection shortcut while disconnected', () => {
    mocks.store.isDongleConnected = false
    mocks.store.connection.isConnected = false
    const wrapper = mountAction()
    const button = connectButton(wrapper)

    // Ionic's always-dark palette maps "dark" to the light foreground color.
    expect(button.props('color')).toBe('dark')
    expect(button.props('fill')).toBe('solid')
    expect(wrapper.text()).not.toContain('Senden')
  })

  test('shows connecting state and prevents duplicate connection attempts', async () => {
    mocks.store.isDongleConnected = false
    mocks.store.connection.isConnected = false
    let resolveConnection!: () => void
    mocks.connectDongle.mockImplementation(() => {
      reactive(mocks.store).isDongleConnecting = true
      return new Promise<void>(resolve => {
        resolveConnection = resolve
      })
    })
    const wrapper = mountAction()
    const button = connectButton(wrapper)

    await button.trigger('click')
    await wrapper.vm.$nextTick()
    await button.trigger('click')

    expect(mocks.connectDongle).toHaveBeenCalledOnce()
    expect(button.props('disabled')).toBe(true)
    expect(button.findComponent(IonSpinner).exists()).toBe(true)

    resolveConnection()
    await flushPromises()
  })

  test('shows the connection error instead of silently returning to Verbinden', async () => {
    mocks.store.isDongleConnected = false
    mocks.store.connection.isConnected = false
    mocks.connectDongle.mockImplementation(async () => {
      mocks.store.connection.lastError = 'Die Dongle-Verbindung hat zu lange gedauert.'
    })
    const wrapper = mountAction()
    await connectButton(wrapper).trigger('click')
    await flushPromises()
    expect(mocks.createAlert).toHaveBeenCalledWith({
      header: 'Dongle-Verbindung fehlgeschlagen',
      message: mocks.store.connection.lastError,
      buttons: ['OK'],
    })
    expect((await mocks.createAlert.mock.results[0].value).present).toHaveBeenCalledOnce()
  })

  test('does not expire the protocol when Bluetooth transmission fails', async () => {
    mocks.sendProtocol.mockResolvedValue(false)
    const wrapper = mountAction()

    await sendButton(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.sendProtocol).toHaveBeenCalledOnce()
  })

  test('shows findings and sends only after the explicit bypass', async () => {
    mocks.checkProtocol.mockResolvedValue(findingResult)
    const wrapper = mountAction()

    await sendButton(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.sendProtocol).not.toHaveBeenCalled()
    expect(modal(wrapper).props()).toMatchObject({
      isOpen: true,
      isChecking: false,
      result: findingResult,
      allowSendAnyway: true,
    })

    modal(wrapper).vm.$emit('send-anyway')
    modal(wrapper).vm.$emit('send-anyway')
    await flushPromises()

    expect(mocks.sendProtocol).toHaveBeenCalledOnce()
  })

  test('requires confirmation before checking a protocol with missing inputs', async () => {
    mocks.store.effectiveProtocolText = 'Protocol with [missing input]'
    mocks.createAlert.mockResolvedValueOnce({
      present: vi.fn().mockResolvedValue(undefined),
      onDidDismiss: vi.fn().mockResolvedValue({ role: 'cancel' }),
    })
    const cancelled = mountAction()

    await sendButton(cancelled).trigger('click')
    await flushPromises()

    expect(mocks.createAlert).toHaveBeenCalledOnce()
    expect(mocks.getNetworkStatus).not.toHaveBeenCalled()
    expect(mocks.checkProtocol).not.toHaveBeenCalled()
    expect(mocks.sendProtocol).not.toHaveBeenCalled()

    vi.clearAllMocks()
    mocks.getNetworkStatus.mockResolvedValue({ connected: true, connectionType: 'cellular' })
    mocks.checkProtocol.mockResolvedValue(cleanResult)
    mocks.sendProtocol.mockResolvedValue(true)
    mocks.scrollToTop.mockResolvedValue(undefined)
    mocks.createAlert.mockResolvedValue({
      present: vi.fn().mockResolvedValue(undefined),
      onDidDismiss: vi.fn().mockResolvedValue({ role: 'confirm' }),
    })
    const confirmed = mountAction()

    await sendButton(confirmed).trigger('click')
    await flushPromises()

    expect(mocks.getNetworkStatus).toHaveBeenCalledOnce()
    expect(mocks.checkProtocol).toHaveBeenCalledOnce()
    expect(mocks.sendProtocol).toHaveBeenCalledOnce()
  })

  test('shows offline confirmation and retries the entire connectivity check', async () => {
    mocks.getNetworkStatus
      .mockResolvedValueOnce({ connected: false, connectionType: 'none' })
      .mockResolvedValueOnce({ connected: true, connectionType: 'wifi' })
    const wrapper = mountAction()

    await sendButton(wrapper).trigger('click')
    await flushPromises()

    expect(mocks.checkProtocol).not.toHaveBeenCalled()
    expect(modal(wrapper).props('checkError')).toBe(true)
    expect(modal(wrapper).props('errorMessage')).toContain('keine Internetverbindung')

    modal(wrapper).vm.$emit('retry')
    await flushPromises()

    expect(mocks.getNetworkStatus).toHaveBeenCalledTimes(2)
    expect(mocks.checkProtocol).toHaveBeenCalledOnce()
    expect(mocks.sendProtocol).toHaveBeenCalledOnce()
  })

  test('allows retry or explicit bypass after connectivity and check failures', async () => {
    mocks.getNetworkStatus.mockRejectedValueOnce(new Error('native status failed'))
    const wrapper = mountAction()

    await sendButton(wrapper).trigger('click')
    await flushPromises()

    expect(modal(wrapper).props('checkError')).toBe(true)
    expect(mocks.sendProtocol).not.toHaveBeenCalled()

    modal(wrapper).vm.$emit('send-anyway')
    await flushPromises()
    expect(mocks.sendProtocol).toHaveBeenCalledOnce()

    mocks.getNetworkStatus.mockResolvedValue({ connected: true, connectionType: 'wifi' })
    mocks.checkProtocol
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValueOnce(cleanResult)
    await sendButton(wrapper).trigger('click')
    await flushPromises()

    expect(modal(wrapper).props('checkError')).toBe(true)
    expect(mocks.sendProtocol).toHaveBeenCalledOnce()

    modal(wrapper).vm.$emit('retry')
    await flushPromises()

    expect(mocks.sendProtocol).toHaveBeenCalledTimes(2)
    expect(mocks.checkProtocol).toHaveBeenCalledTimes(2)
    expect(mocks.getNetworkStatus).toHaveBeenCalledTimes(3)
  })

  test('prevents duplicate checks while a check is pending', async () => {
    let resolveCheck!: (result: ProtocolCheckResult) => void
    mocks.checkProtocol.mockReturnValue(new Promise(resolve => {
      resolveCheck = resolve
    }))
    const wrapper = mountAction()
    const button = sendButton(wrapper)

    await button.trigger('click')
    await button.trigger('click')
    await flushPromises()

    expect(mocks.getNetworkStatus).toHaveBeenCalledOnce()
    expect(mocks.checkProtocol).toHaveBeenCalledOnce()
    expect(button.props('disabled')).toBe(true)

    resolveCheck(cleanResult)
    await flushPromises()

    expect(mocks.sendProtocol).toHaveBeenCalledOnce()
  })

  test('disables sending during an existing Bluetooth transmission', () => {
    mocks.store.connection.isTransmitting = true
    const wrapper = mountAction()

    expect(sendButton(wrapper).props('disabled')).toBe(true)
  })

  test('checks the entire protocol, opens a popover, and transmits only the chosen group', async () => {
    mocks.store.separatedOutputEnabled = true
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await flushPromises()
    expect(mocks.checkProtocol).toHaveBeenCalledWith('Generated protocol text', { onProgress: expect.any(Function) })
    expect(mocks.sendProtocol).not.toHaveBeenCalled()
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    expect(wrapper.get('[data-output-group="empty"]').attributes('disabled')).toBe('true')
    await wrapper.get('[data-output-group="anamnesis"]').trigger('click')
    await flushPromises()
    expect(mocks.sendProtocol).toHaveBeenCalledExactlyOnceWith('Edited anamnesis', {
      markComplete: false, groupId: 'anamnesis', revision: 'revision-1',
    })
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    await wrapper.get('[data-output-group="course"]').trigger('click')
    await flushPromises()
    expect(mocks.checkProtocol).toHaveBeenCalledOnce()
    expect(mocks.sendProtocol).toHaveBeenLastCalledWith('Edited course', expect.objectContaining({ groupId: 'course' }))
  })

  test.each(['warning', 'offline'] as const)('split output still requires send-anyway for %s', async mode => {
    mocks.store.separatedOutputEnabled = true
    if (mode === 'warning') mocks.checkProtocol.mockResolvedValue(findingResult)
    else mocks.getNetworkStatus.mockResolvedValue({ connected: false })
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await flushPromises()
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(false)
    modal(wrapper).vm.$emit('send-anyway')
    await flushPromises()
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    expect(mocks.sendProtocol).not.toHaveBeenCalled()
  })

  test('shows remembered success, confirms resends, and retains marks across popover dismissal', async () => {
    mocks.store.separatedOutputEnabled = true
    mocks.store.sentOutputGroupIds = ['anamnesis']
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await flushPromises()
    expect(wrapper.get('[data-output-group="anamnesis"]').attributes('aria-label')).toBe('ANAMNESE: Gesendet')
    await wrapper.get('[data-output-group="anamnesis"]').trigger('click')
    await flushPromises()
    expect(mocks.createAlert).toHaveBeenCalledWith(expect.objectContaining({ header: 'Erneut senden?' }))
    expect(mocks.sendProtocol).toHaveBeenCalledOnce()
    wrapper.getComponent(IonPopover).vm.$emit('didDismiss')
    await flushPromises()
    expect(sendButton(wrapper).props('disabled')).toBe(false)
    await sendButton(wrapper).trigger('click')
    await flushPromises()
    expect(wrapper.get('[data-output-group="anamnesis"]').attributes('aria-label')).toContain('Gesendet')
  })

  test('hides the popover during transfer, prevents duplicates and reopens after cancellation', async () => {
    mocks.store.separatedOutputEnabled = true
    let finish!: (success: boolean) => void
    mocks.sendProtocol.mockReturnValue(new Promise(resolve => { finish = resolve }))
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await flushPromises()
    const group = wrapper.get('[data-output-group="anamnesis"]')
    await group.trigger('click')
    await flushPromises()
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(false)
    await group.trigger('click')
    expect(mocks.sendProtocol).toHaveBeenCalledOnce()
    finish(false)
    await flushPromises()
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    expect(wrapper.get('[data-output-group="anamnesis"]').attributes('aria-label')).toContain('Noch nicht gesendet')
    expect(wrapper.text()).toContain('nicht vollständig gesendet')
  })

  test.each(['text', 'grouping', 'protocol'] as const)('invalidates an open group session after a %s change', async kind => {
    mocks.store.separatedOutputEnabled = true
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await flushPromises()
    if (kind === 'text') reactive(mocks.store).effectiveProtocolText = 'Changed'
    if (kind === 'grouping') reactive(mocks.store).outputRevision = 'revision-2'
    if (kind === 'protocol') reactive(mocks.store).doku = { identity: 2 }
    await flushPromises()
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(false)
    expect(mocks.sendProtocol).not.toHaveBeenCalled()
    expect(sendButton(wrapper).props('disabled')).toBe(false)
  })

  test('waits for stream completion before automatic transmission', async () => {
    const { create } = useRealCheckCache(cleanResult)
    const finish = deferred<void>()
    create.mockImplementationOnce(async () => (async function* () {
      yield textEvent(JSON.stringify(cleanResult))
      await finish.promise
      yield completedEvent(JSON.stringify(cleanResult))
    })())
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await vi.waitFor(() => expect(modal(wrapper).props('progress')).toBe('receiving'))
    expect(modal(wrapper).props()).toMatchObject({ isChecking: true, result: null })
    expect(mocks.sendProtocol).not.toHaveBeenCalled()
    finish.resolve()
    await vi.waitFor(() => expect(mocks.sendProtocol).toHaveBeenCalledOnce())
  })

  test('resets progress on retry and ignores progress after protocol edits', async () => {
    const first = deferred<ProtocolCheckResult>()
    const retry = deferred<ProtocolCheckResult>()
    mocks.checkProtocol.mockReturnValueOnce(first.promise).mockReturnValueOnce(retry.promise)
    const wrapper = mountAction()
    await sendButton(wrapper).trigger('click')
    await flushPromises()
    const firstProgress = (mocks.checkProtocol.mock.calls[0][1] as ProtocolCheckOptions).onProgress!
    firstProgress('receiving')
    await wrapper.vm.$nextTick()
    expect(modal(wrapper).props('progress')).toBe('receiving')
    first.reject(new Error('Interrupted'))
    await flushPromises()
    modal(wrapper).vm.$emit('retry')
    await flushPromises()
    expect(modal(wrapper).props('progress')).toBe('checking')
    firstProgress('receiving')
    await wrapper.vm.$nextTick()
    expect(modal(wrapper).props('progress')).toBe('checking')
    const retryProgress = (mocks.checkProtocol.mock.calls[1][1] as ProtocolCheckOptions).onProgress!
    retryProgress('receiving')
    await wrapper.vm.$nextTick()
    expect(modal(wrapper).props('progress')).toBe('receiving')
    reactive(mocks.store).effectiveProtocolText = 'Edited protocol'
    await wrapper.vm.$nextTick()
    retryProgress('receiving')
    await wrapper.vm.$nextTick()
    expect(modal(wrapper).props('progress')).toBe('checking')
    retry.resolve(cleanResult)
    await flushPromises()
    expect(mocks.sendProtocol).not.toHaveBeenCalled()
  })

})
