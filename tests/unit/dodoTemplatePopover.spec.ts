import { flushPromises, mount } from '@vue/test-utils'
import { IonPopover } from '@ionic/vue'
import { describe, expect, test } from 'vitest'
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
    expect(wrapper.get('header').text()).toBe('Vorlagen')
    await wrapper.get('[role="menuitem"]').trigger('click')
    expect(wrapper.get('header').text()).toBe('Ergebnis')
    expect(wrapper.findAll('[role="menuitem"]').map(item => item.text())).toEqual(['Verbleib vor Ort', 'Zielklinik'])
    await wrapper.get('[aria-label="Zurück zu den Vorlagen"]').trigger('click')
    expect(wrapper.get('header').text()).toBe('Vorlagen')
    await wrapper.get('[role="menuitem"]').trigger('click')
    await wrapper.findAll('[role="menuitem"]')[1].trigger('click')
    expect(wrapper.emitted('select')).toMatchObject([[{ text: 'Zielklinik ', followUp: 'locations' }]])
    await wrapper.setProps({ isOpen: false })
    await wrapper.setProps({ isOpen: true })
    expect(wrapper.get('header').text()).toBe('Vorlagen')
    wrapper.unmount()
  })

  test('preserves pointer focus and supports keyboard navigation and dismissal', async () => {
    const wrapper = mountMenu()
    await wrapper.setProps({ isOpen: true })
    const first = wrapper.get<HTMLButtonElement>('[role="menuitem"]')
    const pointer = new Event('pointerdown', { bubbles: true, cancelable: true })
    first.element.dispatchEvent(pointer)
    expect(pointer.defaultPrevented).toBe(true)
    wrapper.getComponent(IonPopover).vm.$emit('didPresent')
    expect(document.activeElement).toBe(first.element)
    await first.trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    const rows = wrapper.findAll<HTMLButtonElement>('[role="menuitem"]')
    rows[0].element.focus()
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
