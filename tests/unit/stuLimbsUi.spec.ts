import { enableAutoUnmount, mount, shallowMount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { nextTick } from 'vue'
import * as Ionic from '@ionic/vue'
import { useDokuStore } from '@/store/doku'
import { createLimbInjury, injurySourceIds, limbKeys, limbLabels } from '@/data/blocks/injuries'
import StuLimbs from '@/views/doku/stu/StuLimbs.vue'
import BlockInjuredArm from '@/views/doku/blocks/BlockInjuredArm.vue'
import BlockInjuredLeg from '@/views/doku/blocks/BlockInjuredLeg.vue'
import BlockInjuredLimb from '@/views/doku/blocks/BlockInjuredLimb.vue'
import SampleSymptomsCard from '@/views/doku/sample/SampleSymptomsCard.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
import DodoInputTextArea from '@/components/inputs/DodoInputTextArea.vue'
import DodoToggleChip from '@/components/inputs/DodoToggleChip.vue'
import DodoLimbDms from '@/components/protocol/DodoLimbDms.vue'
import DodoBlockSourceShortcut from '@/components/protocol/DodoBlockSourceShortcut.vue'

vi.mock('@/store/persistence', () => ({
  DOKU_SCHEMA_VERSION: 1, appendProtocolAuditEntry: vi.fn(), loadDokuState: vi.fn(),
  loadProtocolAuditEntries: vi.fn().mockResolvedValue([]), loadTemporaryProtocolState: vi.fn(),
  removeTemporaryProtocolState: vi.fn(), saveDokuState: vi.fn(),
}))
enableAutoUnmount(afterEach)
beforeEach(() => { setActivePinia(createPinia()); useDokuStore().setFlavor('trauma', true) })
const global = {
  renderStubDefaultSlot: true,
  stubs: { ...Object.fromEntries(Object.keys(Ionic).filter(key => key.startsWith('Ion')).map(key => [key, true])),
    DodoInputText: true, DodoInputTextArea: true },
}

test.each(limbKeys)('%s moves its optional examination, exposes only active pDMS and returns keyboard focus on removal', async key => {
  const store = useDokuStore()
  const wrapper = mount(StuLimbs, { global, attachTo: document.body })
  expect(wrapper.findAll('.activate-examination')).toHaveLength(4)
  expect(wrapper.findAllComponents(DodoLimbDms)).toHaveLength(0)
  expect(wrapper.findAllComponents(DodoInputSelect)).toHaveLength(0)
  await wrapper.get(`[data-examination="stu-limb-${key}"] .activate-examination`).trigger('click')
  const section = wrapper.get(`[data-limb-section="${key}"]`)
  expect(section.text()).toContain(limbLabels[key])
  expect(wrapper.find('[data-inactive-limbs]').text()).not.toContain(`${limbLabels[key]} verletzt`)
  expect(section.getComponent(DodoInputSelect).props('modelValue')).toBe('iO')
  expect(section.getComponent(DodoInputSelect).props('options')).toEqual([
    { value: 'iO', label: 'Intakt' }, { value: 'gestoert', label: 'Gestört' }, { value: '', label: 'Nicht anwendbar' },
  ])
  expect(section.find(`[data-block-source="${injurySourceIds[key]}"]`).exists()).toBe(true)
  expect(document.activeElement).toBe(section.get('[data-examination]').element)
  store.saveLimbInjury(key, createLimbInjury())
  section.getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
  await nextTick(); await nextTick()
  expect(wrapper.find(`[data-limb-section="${key}"]`).exists()).toBe(false)
  expect(store.doku.sampler.symptoms.trauma.limbs[key].injuries).toEqual([])
  expect(document.activeElement).toBe(wrapper.get(`[data-examination="stu-limb-${key}"] .activate-examination`).element)
})

test('active sections and the symptoms cards keep the same fixed limb order', async () => {
  const store = useDokuStore()
  for (const key of [...limbKeys].reverse()) store.setLimbInjured(key, true)
  const stu = shallowMount(StuLimbs, { global: { renderStubDefaultSlot: true } })
  expect(stu.findAll('[data-limb-section]').map(section => section.attributes('data-limb-section'))).toEqual(limbKeys)
  const symptoms = shallowMount(SampleSymptomsCard, { global: { renderStubDefaultSlot: true } })
  expect(symptoms.findAllComponents(BlockInjuredArm).map(card => card.props('limbKey'))).toEqual(['armLeft', 'armRight'])
  expect(symptoms.findAllComponents(BlockInjuredLeg).map(card => card.props('limbKey'))).toEqual(['legLeft', 'legRight'])
  const before = JSON.stringify(store.doku)
  stu.unmount()
  mount(StuLimbs, { global })
  expect(JSON.stringify(store.doku)).toBe(before)
  store.setLimbInjured('armLeft', false)
  await nextTick()
  expect(symptoms.findAllComponents(BlockInjuredArm).map(card => card.props('limbKey'))).toEqual(['armRight'])
})

test('STU shortcut and symptoms card edit the same entries without creating entries on opening', async () => {
  const store = useDokuStore()
  store.setLimbInjured('armLeft', true)
  const shortcut = mount(DodoBlockSourceShortcut, { props: { source: 'injured_arm_left' }, global })
  const symptoms = mount(BlockInjuredArm, { props: { limbKey: 'armLeft' }, global })
  const before = JSON.stringify(store.doku)
  await shortcut.get('[data-block-source]').trigger('click')
  expect(JSON.stringify(store.doku)).toBe(before)
  const form = shortcut.getComponent(BlockInjuredLimb)
  const chip = (label: string) => form.findAllComponents(DodoToggleChip).find(chip => chip.text() === label)!
  chip('Unterarm').vm.$emit('update:modelValue', true)
  chip('Fehlstellung').vm.$emit('update:modelValue', true)
  chip('Druckschmerz').vm.$emit('update:modelValue', true)
  await nextTick()
  expect(form.get('[data-injury-editor]').text()).toContain('Wo?')
  expect(form.get('[data-injury-editor]').text()).toContain('Was ist auffällig?')
  await form.get('[data-save-limb-injury]').trigger('click')
  const limb = store.doku.sampler.symptoms.trauma.limbs.armLeft
  expect(limb.injuries).toHaveLength(1)
  const id = limb.injuries[0].id
  await symptoms.get('[data-injury-card]').trigger('click')
  const other = symptoms.getComponent(BlockInjuredLimb)
  const otherChip = (label: string) => other.findAllComponents(DodoToggleChip).find(chip => chip.text() === label)!
  expect(otherChip('Unterarm').props('modelValue')).toBe(true)
  expect(otherChip('Druckschmerz').props('modelValue')).toBe(true)
  otherChip('Schmerz').vm.$emit('update:modelValue', true)
  await other.get('[data-save-limb-injury]').trigger('click')
  expect(limb.injuries).toHaveLength(1)
  expect(limb.injuries[0].id).toBe(id)
  expect(limb.injuries[0].findings).toContain('Schmerz')
  await other.get('[data-add-limb-injury]').trigger('click')
  otherChip('Ellenbogen').vm.$emit('update:modelValue', true)
  otherChip('Wunde').vm.$emit('update:modelValue', true)
  await nextTick()
  otherChip('Schürfwunde').vm.$emit('update:modelValue', true)
  await other.get('[data-save-limb-injury]').trigger('click')
  expect(limb.injuries).toHaveLength(2)
  expect(limb.injuries[0].findings).not.toContain('Wunde')
  expect(limb.injuries[1].location).toBe('Ellenbogen')
  expect(limb.injuries[1].id).not.toBe(id)
  expect(other.getComponent(DodoInputTextArea).props('modelValue')).toBe(store.doku.Xabcde.description)
  store.doku.Xabcde.description.setText('Blutung versorgt')
  await other.get('[data-delete-limb-injury]').trigger('click')
  expect(limb.injuries).toHaveLength(1)
  expect(store.doku.Xabcde.description.value).toBe('Blutung versorgt')
})

test('hiding a wound preserves its details while the report excludes them until reselected', async () => {
  const store = useDokuStore()
  store.setLimbInjured('legRight', true)
  const card = mount(BlockInjuredLeg, { props: { limbKey: 'legRight' }, global })
  await card.get('[data-injury-card]').trigger('click')
  const chip = (label: string) => card.findAllComponents(DodoToggleChip).find(chip => chip.text() === label)!
  expect(chip('Schulter')).toBeUndefined()
  expect(chip('Knie')).toBeDefined()
  chip('Wunde').vm.$emit('update:modelValue', true)
  await nextTick()
  card.findAllComponents(DodoInputText).find(input => input.props('label') === 'Andere Wundart')!.vm.$emit('update:modelValue', 'Sonderform')
  await card.get('[data-save-limb-injury]').trigger('click')
  expect(store.generatedProtocol).toContain('Sonderform')
  chip('Wunde').vm.$emit('update:modelValue', false)
  await card.get('[data-save-limb-injury]').trigger('click')
  expect(store.generatedProtocol).not.toContain('Sonderform')
  expect(store.doku.sampler.symptoms.trauma.limbs.legRight.injuries[0].woundOther).toBe('Sonderform')
  chip('Wunde').vm.$emit('update:modelValue', true)
  await card.get('[data-save-limb-injury]').trigger('click')
  expect(store.generatedProtocol).toContain('Sonderform')
})
