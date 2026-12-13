import { enableAutoUnmount, shallowMount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import StuCard from '@/views/doku/stu/StuCard.vue'
import StuThorax from '@/views/doku/stu/StuThorax.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoExaminationItem from '@/components/examination/DodoExaminationItem.vue'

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
  stubs: { StuThorax: false, DodoInputToggle: false, DodoExaminationItem: false },
}
function toggle(wrapper: VueWrapper, key: string) {
  return wrapper.findAllComponents(DodoInputToggle).find(input => input.vm.$attrs.id === `stu-thorax-${key}`)!
}

describe('Direct Thorax findings', () => {
  test.each(['examined', 'unexamined', 'unassessable'] as const)('shows controls without changing saved %s findings on mount', status => {
    const store = useDokuStore()
    store.doku.stu.regions.thorax = status
    for (const finding of Object.values(store.doku.stu.thorax)) {
      finding.assessed = false
      finding.value = true
    }
    store.doku.stu.thorax.tenderness.assessed = true
    const before = JSON.stringify(store.doku)
    const card = shallowMount(StuCard, { global })
    const thorax = card.get('[data-stu-region="thorax"]')
    expect(thorax.findComponent(DodoInputSelect).exists()).toBe(false)
    expect(thorax.findComponent(DodoExaminationItem).exists()).toBe(false)
    expect(thorax.find('.activate-examination, .remove-examination').exists()).toBe(false)
    expect(thorax.text()).not.toContain('Offene Thoraxwunde')
    expect(thorax.text()).not.toContain('Hautemphysem wird')
    const inputs = card.getComponent(StuThorax).findAllComponents(DodoInputToggle)
    expect(inputs.map(input => input.text())).toEqual([
      'Penetrierende Verletzung', 'Asymmetrische Thoraxexkursion', 'Druckdolenz', 'Krepitation', 'Thoraxwandinstabilität',
    ])
    expect(inputs.map(input => input.props('lines'))).toEqual(['full', 'full', 'full', 'full', 'none'])
    for (const input of inputs) expect(input.props('disabled')).toBe(false)
    expect(toggle(card, 'penetrating').props('modelValue')).toBe(false)
    expect(toggle(card, 'tenderness').props('modelValue')).toBe(true)
    expect(JSON.stringify(store.doku)).toBe(before)
  })

  test.each(['penetrating', 'suckingWound', 'asymmetric', 'tenderness', 'crepitation'] as const)('assesses %s and Thorax only on user changes', async key => {
    const store = useDokuStore()
    const finding = store.doku.stu.thorax[key]
    if (key === 'suckingWound') store.doku.stu.thorax.penetrating.value = true
    finding.assessed = false
    store.doku.stu.regions.thorax = 'unexamined'
    const wrapper = shallowMount(StuThorax, { global })
    toggle(wrapper, key).vm.$emit('update:modelValue', true)
    await nextTick()
    expect(finding.matches(true)).toBe(true)
    expect(store.doku.stu.regions.thorax).toBe('examined')
    toggle(wrapper, key).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(finding.matches(false)).toBe(true)
    expect(toggle(wrapper, key).props('disabled')).toBe(false)
  })

  test('clears the dependent wound when penetration is disabled and leaves it off when re-enabled', async () => {
    const store = useDokuStore()
    const wrapper = shallowMount(StuThorax, { global })
    expect(toggle(wrapper, 'suckingWound')).toBeUndefined()
    toggle(wrapper, 'penetrating').vm.$emit('update:modelValue', true)
    await nextTick()
    expect(wrapper.findAllComponents(DodoInputToggle).map(input => input.vm.$attrs.id)).toEqual([
      'stu-thorax-penetrating', 'stu-thorax-suckingWound', 'stu-thorax-asymmetric',
      'stu-thorax-tenderness', 'stu-thorax-crepitation', 'stu-thorax-instability',
    ])
    expect(toggle(wrapper, 'suckingWound').props('lines')).toBe('full')
    toggle(wrapper, 'suckingWound').vm.$emit('update:modelValue', true)
    await nextTick()
    expect(store.stuResult.regions.thorax.summary).toContain('luftsaugende Thoraxwunde')
    toggle(wrapper, 'penetrating').vm.$emit('update:modelValue', false)
    await nextTick()
    expect(toggle(wrapper, 'suckingWound')).toBeUndefined()
    expect(store.doku.stu.thorax.suckingWound.matches(false)).toBe(true)
    expect(store.generatedProtocol).not.toContain('luftsaugende Thoraxwunde')
    expect(store.stuResult.regions.thorax.summary).toBe('Unauffällig')
    toggle(wrapper, 'penetrating').vm.$emit('update:modelValue', true)
    await nextTick()
    expect(toggle(wrapper, 'suckingWound').props('modelValue')).toBe(false)
    expect(store.generatedProtocol).toContain('keine luftsaugende Thoraxwunde')
  })

  test('updates shared chest-wall instability and marks Thorax examined', async () => {
    const store = useDokuStore()
    store.doku.stu.regions.thorax = 'unassessable'
    const before = JSON.stringify(store.doku.stu.thorax)
    const wrapper = shallowMount(StuThorax, { global })
    toggle(wrapper, 'instability').vm.$emit('update:modelValue', true)
    await nextTick()
    expect(store.doku.sampler.symptoms.trauma.thorax.hasUnstableChestWall).toBe(true)
    expect(store.doku.stu.regions.thorax).toBe('examined')
    expect(store.stuResult.regions.thorax.summary).toBe('Thoraxwandinstabilität')
    expect(store.context.isCritical).toBe(true)
    toggle(wrapper, 'instability').vm.$emit('update:modelValue', false)
    await nextTick()
    expect(store.doku.sampler.symptoms.trauma.thorax.hasUnstableChestWall).toBe(false)
    expect(store.stuResult.regions.thorax.text).toContain('Thoraxwand in zwei Ebenen stabil')
    expect(store.context.isCritical).toBe(false)
    expect(JSON.stringify(store.doku.stu.thorax)).toBe(before)
  })
})
