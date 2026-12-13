import { enableAutoUnmount, shallowMount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import { stuBackLevels } from '@/types/protocol/stu'
import StuBack from '@/views/doku/stu/StuBack.vue'
import StuCard from '@/views/doku/stu/StuCard.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoExaminationItem from '@/components/examination/DodoExaminationItem.vue'
import DodoToggleChip from '@/components/inputs/DodoToggleChip.vue'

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

const global = { renderStubDefaultSlot: true, stubs: { StuBack: false, DodoInputToggle: false } }
const keys = ['tenderness', 'injury', 'stepOff', 'guarding'] as const
function toggle(wrapper: VueWrapper, key: typeof keys[number]) {
  return wrapper.findAllComponents(DodoInputToggle).find(input => input.vm.$attrs.id === `stu-back-${key}`)!
}

describe('Direct Rücken/Wirbelsäule findings', () => {
  test.each(['examined', 'unexamined', 'unassessable'] as const)('shows controls without changing saved %s data on mount', status => {
    const store = useDokuStore()
    const stu = store.doku.stu
    stu.regions.back = status
    for (const key of keys) {
      Object.assign(stu.back[key], { assessed: false, value: true })
      stu.backLevels[key] = ['LWS']
    }
    stu.back.tenderness.assessed = true
    const before = JSON.stringify(store.doku)
    const card = shallowMount(StuCard, { global })
    const back = card.findComponent(StuBack)
    expect(back.findAllComponents(DodoInputToggle).map(input => input.text())).toEqual([
      'Lokaler Druckschmerz (NRS ≥ 5)', 'Sichtbare Verletzung', 'Deformität/Stufenbildung', 'Muskelhartspann',
    ])
    expect(back.findComponent(DodoInputSelect).exists()).toBe(false)
    expect(back.findComponent(DodoExaminationItem).exists()).toBe(false)
    expect(back.text()).not.toContain('Untersuchung')
    expect(back.text()).not.toContain('Ungefähre Höhe')
    expect(toggle(back, 'tenderness').props('modelValue')).toBe(true)
    expect(toggle(back, 'injury').props('modelValue')).toBe(false)
    expect(back.findAllComponents(DodoToggleChip).map(chip => chip.text())).toEqual([...stuBackLevels])
    expect(JSON.stringify(store.doku)).toBe(before)
    expect(store.doku.sampler.symptoms.trauma.spine.needPainTreatment).toBe(false)
  })

  test.each(keys)('records positive and negative %s findings and preserves height selections', async key => {
    const store = useDokuStore()
    const stu = store.doku.stu
    stu.regions.back = 'unexamined'
    stu.back[key].assessed = false
    const wrapper = shallowMount(StuBack, { global })
    toggle(wrapper, key).vm.$emit('update:modelValue', true)
    await nextTick()
    expect(stu.back[key].matches(true)).toBe(true)
    expect(stu.regions.back).toBe('examined')
    expect(store.doku.sampler.symptoms.trauma.spine.needPainTreatment).toBe(key === 'tenderness')

    const chip = () => wrapper.findAllComponents(DodoToggleChip).find(input => input.text() === 'LWS')!
    stu.regions.back = 'unassessable'
    chip().vm.$emit('update:modelValue', true)
    await nextTick()
    expect(stu.regions.back).toBe('examined')
    expect(stu.backLevels[key]).toEqual(['LWS'])
    expect(store.stuResult.regions.back.summary).toContain('LWS')

    toggle(wrapper, key).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(stu.back[key].matches(false)).toBe(true)
    expect(wrapper.findAllComponents(DodoToggleChip)).toHaveLength(0)
    expect(stu.backLevels[key]).toEqual(['LWS'])
    expect(store.stuResult.regions.back.summary).toBe('Unauffällig')
    toggle(wrapper, key).vm.$emit('update:modelValue', true)
    await nextTick()
    expect(chip().props('modelValue')).toBe(true)
    stu.regions.back = 'unexamined'
    chip().vm.$emit('update:modelValue', false)
    await nextTick()
    expect(stu.regions.back).toBe('examined')
    expect(stu.backLevels[key]).toEqual([])
    expect(store.stuResult.regions.back.summary).not.toContain('Höhe nicht näher bezeichnet')
  })

  test('keeps pressure pain coupling one-way and does not clear the symptom on toggle-off', async () => {
    const store = useDokuStore()
    const spine = store.doku.sampler.symptoms.trauma.spine
    const wrapper = shallowMount(StuBack, { global })
    const pain = toggle(wrapper, 'tenderness')
    pain.vm.$emit('update:modelValue', true)
    await nextTick()
    expect(spine.needPainTreatment).toBe(true)
    expect(spine.immoState.title).toBe('Immo-Ampel Rot')
    pain.vm.$emit('update:modelValue', false)
    await nextTick()
    expect(spine.needPainTreatment).toBe(true)
    expect(store.stuResult.regions.back.text).not.toContain('kein lokaler Druckschmerz mit NRS ≥ 5')
    pain.vm.$emit('update:modelValue', true)
    spine.needPainTreatment = false
    await nextTick()
    expect(store.doku.stu.back.tenderness.matches(true)).toBe(true)
    pain.vm.$emit('update:modelValue', false)
    pain.vm.$emit('update:modelValue', true)
    await nextTick()
    expect(spine.needPainTreatment).toBe(true)
  })
})
