import { enableAutoUnmount, mount, shallowMount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import * as Ionic from '@ionic/vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import StuCard from '@/views/doku/stu/StuCard.vue'
import StuAbdomen from '@/views/doku/stu/StuAbdomen.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoExaminationItem from '@/components/examination/DodoExaminationItem.vue'
import DodoItemModal from '@/components/ui/DodoItemModal.vue'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1, appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(),
  loadProtocolAuditEntries: vi.fn().mockResolvedValue([]), loadTemporaryProtocolState: vi.fn(),
  removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))

enableAutoUnmount(afterEach)
beforeEach(() => {
  setActivePinia(createPinia())
  const store = useDokuStore()
  store.doku.ident.age.timespan = 35
  store.setFlavor('trauma', true)
})

const global = {
  renderStubDefaultSlot: true,
  stubs: { StuAbdomen: false, DodoInputToggle: false, DodoExaminationItem: false },
}
function toggle(wrapper: VueWrapper, key: string) {
  return wrapper.findAllComponents(DodoInputToggle).find(input => input.vm.$attrs.id === `stu-abdomen-${key}`)!
}

describe('Direct Abdomen findings', () => {
  test.each(['examined', 'unexamined', 'unassessable'] as const)('shows controls without changing saved %s findings on mount', status => {
    const store = useDokuStore()
    store.doku.stu.regions.abdomen = status
    store.doku.stu.abdomen.penetrating.assessed = false
    store.doku.stu.abdomen.penetrating.value = true
    store.doku.stu.abdomen.distended.value = true
    store.doku.xabcdE.abdominal.assessed = false
    const before = JSON.stringify(store.doku)
    const card = shallowMount(StuCard, { global })
    const abdomen = card.get('[data-stu-region="abdomen"]')
    expect(abdomen.findComponent(DodoInputSelect).exists()).toBe(false)
    expect(abdomen.findComponent(DodoExaminationItem).exists()).toBe(false)
    expect(abdomen.find('.activate-examination, .remove-examination').exists()).toBe(false)
    expect(abdomen.text()).not.toMatch(/Untersuchung|Druckdolenz/)
    const inputs = card.getComponent(StuAbdomen).findAllComponents(DodoInputToggle)
    expect(inputs.map(input => input.text())).toEqual(['Penetrierende Verletzung', 'Aufgetrieben', 'Bauchschmerz'])
    expect(inputs.map(input => input.props('lines'))).toEqual(['full', 'full', 'none'])
    for (const input of inputs) expect(input.props('disabled')).toBe(false)
    expect(toggle(card, 'penetrating').props('modelValue')).toBe(false)
    expect(toggle(card, 'distended').props('modelValue')).toBe(true)
    expect(JSON.stringify(store.doku)).toBe(before)
  })

  test.each(['penetrating', 'distended'] as const)('assesses %s and Abdomen on user changes', async key => {
    const store = useDokuStore()
    const finding = store.doku.stu.abdomen[key]
    finding.assessed = false
    store.doku.stu.regions.abdomen = 'unexamined'
    const wrapper = shallowMount(StuAbdomen, { global })
    toggle(wrapper, key).vm.$emit('update:modelValue', true)
    await nextTick()
    expect(finding.matches(true)).toBe(true)
    expect(store.doku.stu.regions.abdomen).toBe('examined')
    toggle(wrapper, key).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(finding.matches(false)).toBe(true)
  })

  test('opens the shared symptom dialog without mutations and preserves examination findings when pain is disabled', async () => {
    const store = useDokuStore()
    store.doku.stu.regions.abdomen = 'unassessable'
    store.doku.xabcdE.abdominal.assessed = false
    const wrapper = mount(StuAbdomen, { attachTo: document.body, global: {
      renderStubDefaultSlot: true,
      stubs: Object.fromEntries(Object.keys(Ionic).filter(key => key.startsWith('Ion')).map(key => [key, true])),
    } })
    const pain = toggle(wrapper, 'pain')
    expect(pain.props('modelValue')).toBe(false)
    expect(wrapper.find('[data-block-source="bauchschmerz"]').exists()).toBe(false)
    pain.vm.$emit('update:modelValue', true)
    await nextTick()
    expect(store.doku.stu.regions.abdomen).toBe('examined')
    expect(store.doku.xabcdE.abdominal.assessed).toBe(true)
    expect(store.context.hasAbdominalIssue).toBe(true)
    // Opening the modal must also leave a historical region status untouched.
    store.doku.stu.regions.abdomen = 'unexamined'
    const before = JSON.stringify(store.doku)
    await wrapper.get('[data-block-source="bauchschmerz"]').trigger('click')
    const modal = wrapper.getComponent(DodoItemModal)
    expect(modal.getComponent(Ionic.IonModal).props('isOpen')).toBe(true)
    expect(JSON.stringify(store.doku)).toBe(before)
    store.doku.stu.regions.abdomen = 'examined'
    const select = (label: string) => modal.findAllComponents(DodoInputSelect).find(input => input.props('label') === label)!
    select('Abwehrspannung').vm.$emit('update:modelValue', 'leichte')
    select('Peristaltik').vm.$emit('update:modelValue', 'hochgestellt')
    select('Beginn').vm.$emit('update:modelValue', 'plötzlicher Beginn')
    await nextTick()
    expect(store.generatedProtocol.match(/plötzlicher Beginn/g)).toHaveLength(1)
    modal.getComponent(Ionic.IonModal).vm.$emit('willDismiss')
    await nextTick()
    const focus = vi.spyOn(wrapper.get('[data-block-source="bauchschmerz"]').element as HTMLElement, 'focus')
    modal.getComponent(Ionic.IonModal).vm.$emit('didDismiss')
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    store.doku.stu.regions.abdomen = 'unassessable'
    pain.vm.$emit('update:modelValue', false)
    await nextTick()
    expect(store.doku.stu.regions.abdomen).toBe('examined')
    expect(wrapper.find('[data-block-source="bauchschmerz"]').exists()).toBe(false)
    expect(store.doku.textAreaBlocks.bauchschmerz.details.onset).toBe('')
    expect(store.doku.xabcdE.abdominal.value.guarding).toBe('leichte')
    expect(store.doku.xabcdE.abdominal.value.peristalsis).toBe('hochgestellt')
    expect(store.stuResult.regions.abdomen.text).toContain('leichte Abwehrspannung; Darmgeräusche hochgestellt; kein spontaner Bauchschmerz')
    expect(store.generatedProtocol).not.toContain('plötzlicher Beginn')
    pain.vm.$emit('update:modelValue', true)
    await nextTick()
    expect(wrapper.find('[data-block-source="bauchschmerz"]').exists()).toBe(true)
    expect(store.doku.textAreaBlocks.bauchschmerz.details.onset).toBe('')
  })
})
