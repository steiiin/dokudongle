import { flushPromises, mount } from '@vue/test-utils'
import { IonPopover } from '@ionic/vue'
import { describe, expect, test, vi } from 'vitest'
import DodoTemplatePopover from '@/components/text-assist/DodoTemplatePopover.vue'
import { templatesForContext } from '@/services/text-assist/templates'

const mountMenu = () => mount(DodoTemplatePopover, {
  attachTo: document.body,
  props: { isOpen: false, nodes: templatesForContext('treatment.tasks'), keyboardNavigation: true },
  global: { stubs: { IonPopover: { template: '<div><slot /></div>' }, IonIcon: true } },
})

describe('template popover', () => {
  test('requests synchronous editor focus restoration only for pointer presentation', async () => {
    const wrapper = mountMenu()
    await wrapper.setProps({ isOpen: true, keyboardNavigation: false })
    wrapper.getComponent(IonPopover).vm.$emit('willPresent')
    expect(wrapper.emitted('retain-editor-focus')).toHaveLength(1)
    await wrapper.setProps({ keyboardNavigation: true })
    wrapper.getComponent(IonPopover).vm.$emit('willPresent')
    expect(wrapper.emitted('retain-editor-focus')).toHaveLength(1)
    wrapper.unmount()
  })

  test('navigates categories, goes back, selects leaves and resets when reopened', async () => {
    const wrapper = mountMenu()
    await wrapper.setProps({ isOpen: true })
    expect(wrapper.get('ion-list').attributes('aria-label')).toBe('Vorlagen')
    await wrapper.get('ion-item').trigger('click')
    expect(wrapper.get('ion-list').attributes('aria-label')).toBe('Ergebnis')
    expect(wrapper.findAll('ion-item').map(item => item.text())).toEqual(['Ergebnis', 'Verbleib vor Ort', 'Zielklinik'])
    await wrapper.get('ion-item.small-header').trigger('click')
    expect(wrapper.get('ion-list').attributes('aria-label')).toBe('Vorlagen')
    await wrapper.get('ion-item').trigger('click')
    await wrapper.findAll('ion-item')[2].trigger('click')
    expect(wrapper.emitted('select')).toMatchObject([[{ text: 'Zielklinik ', followUp: 'locations' }]])
    await wrapper.setProps({ isOpen: false })
    await wrapper.setProps({ isOpen: true })
    expect(wrapper.get('ion-list').attributes('aria-label')).toBe('Vorlagen')
    wrapper.unmount()
  })

  test('preserves pointer focus and supports keyboard navigation and dismissal', async () => {
    const wrapper = mountMenu()
    await wrapper.setProps({ isOpen: true })
    const first = wrapper.get<HTMLIonItemElement>('ion-item')
    const pointer = new Event('pointerdown', { bubbles: true, cancelable: true })
    first.element.dispatchEvent(pointer)
    expect(pointer.defaultPrevented).toBe(true)
    await vi.waitFor(() => expect(first.element.shadowRoot?.querySelector('button')).toBeTruthy())
    wrapper.getComponent(IonPopover).vm.$emit('didPresent')
    expect(document.activeElement).toBe(first.element)
    expect(first.element.shadowRoot?.activeElement).toBe(first.element.shadowRoot?.querySelector('button'))
    await first.trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    const rows = wrapper.findAll<HTMLIonItemElement>('ion-item')
    await vi.waitFor(() => expect(rows[0].element.shadowRoot?.querySelector('button')).toBeTruthy())
    rows[0].element.shadowRoot!.querySelector('button')!.focus()
    await rows[0].trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(rows[1].element)
    await rows[1].trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(rows[0].element)
    await rows[0].trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('close')).toHaveLength(1)
    wrapper.getComponent(IonPopover).vm.$emit('didDismiss')
    expect(wrapper.emitted('close')).toHaveLength(2)
    wrapper.unmount()
  })
})
