import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createPinia } from 'pinia'

const mocks = vi.hoisted(() => ({
  hide: vi.fn().mockResolvedValue(undefined),
  reload: vi.fn(),
  start: vi.fn(() => new Promise<void>(() => undefined)),
  initialize: vi.fn(() => new Promise<void>(() => undefined)),
  loadStoredValue: vi.fn().mockResolvedValue(null),
  state: {
    status: 'loading' as const,
    errorMessage: null,
  },
}))

vi.mock('@/services/proofreading/ProofreadingManager', () => ({
  proofreadingManager: { initialize: mocks.initialize, dispose: vi.fn() },
}))
vi.mock('@/store/persistence', () => ({ loadStoredValue: mocks.loadStoredValue }))

vi.mock('@/services/app-startup', () => ({
  appStartup: {
    state: mocks.state,
    start: mocks.start,
    reload: mocks.reload,
  },
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: () => false,
  },
}))

vi.mock('@capacitor/splash-screen', () => ({
  SplashScreen: {
    hide: mocks.hide,
  },
}))

vi.mock('@ionic/vue', () => ({
  IonApp: {
    template: '<div class="ion-app"><slot /></div>',
  },
  IonIcon: { template: '<span class="ion-icon" />' },
  IonRouterOutlet: {
    template: '<div class="router-outlet" />',
  },
}))

import App from '@/App.vue'

describe('application startup shell', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.loadStoredValue.mockReset().mockResolvedValue(null)
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0)
      return 1
    })
  })
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

  test('renders loading content before startup settles or routes mount', async () => {
    const wrapper = mount(App, { global: { plugins: [createPinia()] } })

    expect(wrapper.find('.startup-hourglass').exists()).toBe(true)
    expect(wrapper.find('[role="status"]').exists()).toBe(true)
    expect(wrapper.find('.router-outlet').exists()).toBe(false)
    expect(mocks.initialize).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(mocks.start).toHaveBeenCalledOnce())
    expect(mocks.initialize).toHaveBeenCalledOnce()
    wrapper.unmount()
  })

  test('starts the application without waiting for proofreading settings', async () => {
    mocks.loadStoredValue.mockReturnValueOnce(new Promise(() => undefined))
    const wrapper = mount(App, { global: { plugins: [createPinia()] } })
    await flushPromises()
    expect(mocks.start).toHaveBeenCalledOnce()
    expect(mocks.initialize).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  test('keeps startup independent of proofreading settings errors', async () => {
    mocks.loadStoredValue.mockRejectedValueOnce(new Error('storage'))
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const wrapper = mount(App, { global: { plugins: [createPinia()] } })
    await flushPromises()
    expect(mocks.start).toHaveBeenCalledOnce()
    expect(mocks.initialize).not.toHaveBeenCalled()
    expect(warning).toHaveBeenCalledWith('[startup] Could not load proofreading settings.', expect.any(Error))
    wrapper.unmount()
  })

  test('does not load the worker when the saved setting is system mode', async () => {
    mocks.loadStoredValue.mockResolvedValueOnce({ version: 1, mode: 'system' })
    const wrapper = mount(App, { global: { plugins: [createPinia()] } })
    await flushPromises()
    expect(mocks.start).toHaveBeenCalledOnce()
    expect(mocks.initialize).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})
