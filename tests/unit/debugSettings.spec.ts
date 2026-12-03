import { IonButton, IonSpinner } from '@ionic/vue'
import { flushPromises, shallowMount } from '@vue/test-utils'
import { reactive } from 'vue'
import { beforeEach, expect, test, vi } from 'vitest'
import DebugSettingsCard from '@/views/settings/DebugSettingsCard.vue'

const mocks = vi.hoisted(() => ({
  store: { isProtocolAuditExporting: false, downloadProtocolAuditJsonl: vi.fn() },
}))
vi.mock('@/store/doku', () => ({ useDokuStore: () => reactive(mocks.store) }))
const mountCard = () => shallowMount(DebugSettingsCard, { global: { renderStubDefaultSlot: true } })
beforeEach(() => {
  mocks.store.isProtocolAuditExporting = false
  mocks.store.downloadProtocolAuditJsonl.mockReset().mockResolvedValue('downloaded')
})

test('shows progress, suppresses duplicate clicks and permits another export after completion', async () => {
  let finish!: (result: string) => void
  mocks.store.downloadProtocolAuditJsonl.mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
  const wrapper = mountCard()
  expect(wrapper.text()).toContain('Debug')
  const button = wrapper.getComponent(IonButton)
  expect(button.text()).toBe('Protokolle als JSONL herunterladen')
  button.vm.$emit('click')
  button.vm.$emit('click')
  await wrapper.vm.$nextTick()
  expect(mocks.store.downloadProtocolAuditJsonl).toHaveBeenCalledOnce()
  expect(button.props('disabled')).toBe(true)
  expect(wrapper.findComponent(IonSpinner).exists()).toBe(true)
  expect(button.text()).toContain('Export läuft')
  finish('downloaded')
  await flushPromises()
  expect(button.props('disabled')).toBe(false)
  expect(wrapper.findComponent(IonSpinner).exists()).toBe(false)
  expect(wrapper.get('[role="status"]').text()).toContain('Debug-Einträge wurden entfernt')
  button.vm.$emit('click')
  await flushPromises()
  expect(mocks.store.downloadProtocolAuditJsonl).toHaveBeenCalledTimes(2)
})

test('reflects an export already running when the card mounts', async () => {
  mocks.store.isProtocolAuditExporting = true
  const wrapper = mountCard()
  const button = wrapper.getComponent(IonButton)
  expect(button.props('disabled')).toBe(true)
  button.vm.$emit('click')
  expect(mocks.store.downloadProtocolAuditJsonl).not.toHaveBeenCalled()
  reactive(mocks.store).isProtocolAuditExporting = false
  await wrapper.vm.$nextTick()
  expect(button.props('disabled')).toBe(false)
})

test.each(['empty', 'cancelled', 'cleanup-failed', 'rejected'])('handles %s and permits retry', async outcome => {
  if (outcome === 'rejected') mocks.store.downloadProtocolAuditJsonl.mockRejectedValueOnce(new Error('export failed'))
  else mocks.store.downloadProtocolAuditJsonl.mockResolvedValueOnce(outcome)
  const wrapper = mountCard()
  const button = wrapper.getComponent(IonButton)
  button.vm.$emit('click')
  await flushPromises()
  if (outcome === 'empty') expect(wrapper.get('[role="status"]').text()).toBe('Keine neuen Debug-Protokolle vorhanden.')
  if (outcome === 'cancelled') {
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  }
  if (outcome === 'cleanup-failed') expect(wrapper.get('[role="alert"]').text()).toContain('beim nächsten Download erneut enthalten')
  if (outcome === 'rejected') expect(wrapper.get('[role="alert"]').text()).toContain('Die Einträge bleiben gespeichert')
  expect(button.props('disabled')).toBe(false)
  button.vm.$emit('click')
  await flushPromises()
  expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  expect(wrapper.get('[role="status"]').text()).toContain('Export abgeschlossen')
})
