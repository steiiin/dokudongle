import { enableAutoUnmount, flushPromises, shallowMount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useDokuStore } from '@/store/doku'
import StuHead from '@/views/doku/stu/StuHead.vue'
import StuCard from '@/views/doku/stu/StuCard.vue'
import SampleInjuries from '@/views/doku/sample/SampleInjuries.vue'
import SampleSymptomsCard from '@/views/doku/sample/SampleSymptomsCard.vue'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoInputSelectLR from '@/components/inputs/DodoInputSelectLR.vue'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
import DodoInputToggle from '@/components/inputs/DodoInputToggle.vue'
import DodoInputToggleOptional from '@/components/inputs/DodoInputToggleOptional.vue'
import DodoExaminationItem from '@/components/examination/DodoExaminationItem.vue'
import DodoBlockSourceShortcut from '@/components/protocol/DodoBlockSourceShortcut.vue'
import DodoToggleChip from '@/components/inputs/DodoToggleChip.vue'
import DodoItemModal from '@/components/ui/DodoItemModal.vue'
import { WOUND_LOCATION } from '@/data/blocks/kopfschmerz'
import BlockKopfschmerzCard from '@/views/doku/blocks/BlockKopfschmerzCard.vue'
import SampleSymptomsTrauma from '@/views/doku/sample/SampleSymptomsTrauma.vue'
import AbcdeDisabilityCard from '@/views/doku/abcde/AbcdeDisabilityCard.vue'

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
  stubs: { DodoInputToggleOptional: false, DodoExaminationItem: false, DodoInputToggle: false },
}
function toggle(wrapper: VueWrapper, id: string) {
  return wrapper.findAllComponents(DodoInputToggle).find(input => input.vm.$attrs.id === id)!
}
function optionalToggle(wrapper: VueWrapper, id: string) {
  return wrapper.findAllComponents(DodoInputToggleOptional).find(input => input.props('id') === id)!
}
function select(wrapper: VueWrapper, label: string) {
  return wrapper.findAllComponents(DodoInputSelect).find(input => input.props('label') === label)
}

describe('STU head quick entry', () => {
  test('keeps the head controls directly available, including previously unexamined findings', async () => {
    const store = useDokuStore()
    const wrapper = shallowMount(StuHead, { global })
    expect(wrapper.findAllComponents(DodoExaminationItem).map(item => item.props('id'))).toEqual(['stu-head-injury', 'stu-skull'])
    expect(optionalToggle(wrapper, 'stu-head-injury').props('label')).toBe('Hinweis auf Kopftrauma?')
    expect(wrapper.findAll('.activate-examination')).toHaveLength(2)
    expect(wrapper.getComponent(DodoInputSelectLR).props('label')).toBe('Ohren')
    expect(select(wrapper, 'Nase')).toBeDefined()
    expect(wrapper.find('[data-stu-field="periorbital"]').exists()).toBe(true)
    expect(toggle(wrapper, 'stu-initially-unconscious')).toBeUndefined()
    expect(wrapper.findAll('ion-item-divider-stub')).toHaveLength(0)
    store.doku.stu.regions.head = 'unexamined'
    store.doku.stu.head.ear.assessed = false
    store.doku.stu.head.nose.assessed = false
    await nextTick()
    expect(wrapper.text()).not.toContain('Bisher nicht untersucht')
    expect(wrapper.getComponent(DodoInputSelectLR).props('left')).toBe('')
    expect(select(wrapper, 'Nase')?.props('description')).toBe('Bisher nicht erhoben')
    expect(optionalToggle(wrapper, 'stu-skull').find('.activate-examination').exists()).toBe(true)
    expect(wrapper.findAllComponents(DodoExaminationItem).map(item => item.props('id'))).toEqual(['stu-head-injury', 'stu-skull'])
  })

  test('activates the gray skull row and clears its finding when the toggle is switched off', async () => {
    const store = useDokuStore()
    const wrapper = shallowMount(StuHead, { global })
    const skull = optionalToggle(wrapper, 'stu-skull')
    expect(skull.props('modelValue')).toBe(false)
    expect(skull.find('.examination-inactive').exists()).toBe(true)
    expect(skull.findComponent(DodoInputToggle).exists()).toBe(false)
    expect(store.stuResult.text).not.toContain('Schädeldeformität')

    await skull.get('.activate-examination').trigger('click')
    await nextTick()
    expect(skull.props('modelValue')).toBe(true)
    expect(skull.find('.activate-examination').exists()).toBe(false)
    expect(skull.getComponent(DodoInputToggle).props('modelValue')).toBe(true)
    expect(store.doku.stu.head.skullDeformity.matches(true)).toBe(true)
    expect(optionalToggle(wrapper, 'stu-head-injury')).toBeUndefined()
    expect(wrapper.findComponent(SampleInjuries).exists()).toBe(false)
    expect(select(wrapper, 'Amnesie')).toBeDefined()
    expect(store.stuResult.hasPositiveFindings).toBe(true)
    expect(store.stuResult.text).toContain('Schädeldeformität/Stufenbildung')
    expect(store.stuResult.text).not.toContain('keine Schädeldeformität')

    skull.getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(skull.props('modelValue')).toBe(false)
    expect(skull.find('.examination-inactive').exists()).toBe(true)
    expect(skull.find('.activate-examination').exists()).toBe(true)
    expect(store.doku.stu.head.skullDeformity.assessed).toBe(false)
    expect(store.doku.stu.head.skullDeformity.value).toBe(false)
    expect(optionalToggle(wrapper, 'stu-head-injury').props('modelValue')).toBe(false)
    expect(store.doku.sampler.symptoms.trauma.head.isInjured).toBe(false)
    expect(store.stuResult.hasPositiveFindings).toBe(false)
    expect(store.stuResult.text).not.toContain('Schädeldeformität')
  })

  test('uses one nasal select while preserving mixed historical sides until the user changes it', async () => {
    const store = useDokuStore()
    store.doku.stu.head.nose.value = { left: 'bloody', right: 'clear' }
    const wrapper = shallowMount(StuHead, { global })
    const nose = select(wrapper, 'Nase')!
    expect(wrapper.findAllComponents(DodoInputSelectLR)).toHaveLength(1)
    expect(nose.props('modelValue')).toBe('')
    expect(nose.props('description')).toBe('Bisher: links Blut, rechts Liquor')
    expect(optionalToggle(wrapper, 'stu-head-injury')).toBeUndefined()
    expect(wrapper.findComponent(SampleInjuries).exists()).toBe(false)
    expect(store.doku.stu.head.nose.value).toEqual({ left: 'bloody', right: 'clear' })
    expect(nose.props('options')).toEqual([
      { value: 'none', label: 'Frei' }, { value: 'bloody', label: 'Blut' }, { value: 'clear', label: 'Liquor' },
    ])
    nose.vm.$emit('update:modelValue', 'clear')
    await nextTick()
    expect(store.doku.stu.head.nose.value).toEqual({ left: 'clear', right: 'clear' })
    expect(nose.props('modelValue')).toBe('clear')
    expect(nose.props('description')).toBeUndefined()
    expect(store.stuResult.regions.head.text).toContain('Liquoraustritt Nase')
  })

  test('derives plausible injury from ear findings and restores the unchanged manual choice when they clear', async () => {
    const store = useDokuStore()
    const history = store.doku.sampler.symptoms.trauma.head
    const wrapper = shallowMount(StuHead, { global })
    const ears = wrapper.getComponent(DodoInputSelectLR)
    ears.vm.$emit('update:left', 'none')
    await nextTick()
    expect(optionalToggle(wrapper, 'stu-head-injury').props('modelValue')).toBe(false)
    ears.vm.$emit('update:left', 'bloody')
    await nextTick()
    expect(optionalToggle(wrapper, 'stu-head-injury')).toBeUndefined()
    expect(history.isInjured).toBe(false)
    expect(wrapper.findComponent(SampleInjuries).exists()).toBe(false)
    expect(wrapper.findAll('ion-item-divider-stub').map(divider => divider.text())).toEqual(['SHT'])
    toggle(wrapper, 'stu-initially-unconscious').vm.$emit('update:modelValue', true)
    select(wrapper, 'Amnesie')!.vm.$emit('update:modelValue', 'retrograd')
    await nextTick()
    expect(store.generatedProtocol).toContain('bewusstlos')
    expect(store.generatedProtocol).toContain('retrograde Amnesie')

    ears.vm.$emit('update:left', 'none')
    await nextTick()
    expect(optionalToggle(wrapper, 'stu-head-injury').props('modelValue')).toBe(false)
    expect(select(wrapper, 'Amnesie')).toBeUndefined()
    expect(history.Amnesia).toBe('retrograd')
    expect(store.generatedProtocol).not.toContain('retrograde Amnesie')

    await optionalToggle(wrapper, 'stu-head-injury').get('.activate-examination').trigger('click')
    ears.vm.$emit('update:right', 'clear')
    await nextTick()
    expect(optionalToggle(wrapper, 'stu-head-injury')).toBeUndefined()
    expect(history.isInjured).toBe(true)
    ears.vm.$emit('update:right', 'none')
    await nextTick()
    expect(optionalToggle(wrapper, 'stu-head-injury').props('modelValue')).toBe(true)
    expect(select(wrapper, 'Amnesie')?.props('modelValue')).toBe('retrograd')
    expect(store.generatedProtocol).toContain('retrograde Amnesie')

    optionalToggle(wrapper, 'stu-head-injury').getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    await nextTick()
    store.setHeadache(true)
    store.doku.stu.injuries.push({ region: 'head', kinds: ['Wunde'], description: 'Stirn' })
    await nextTick()
    expect(optionalToggle(wrapper, 'stu-head-injury').props('modelValue')).toBe(false)
    expect(wrapper.findComponent(SampleInjuries).exists()).toBe(false)
    expect(select(wrapper, 'Amnesie')).toBeUndefined()
    expect(history.isInjured).toBe(false)
    expect(optionalToggle(wrapper, 'stu-headache')).toBeUndefined()
    expect(toggle(wrapper, 'stu-wound-pain')).toBeUndefined()
  })

  test('updates shared SHT and headache state without introducing a second injury editor', async () => {
    const store = useDokuStore()
    const wrapper = shallowMount(StuHead, { global })
    const disability = shallowMount(AbcdeDisabilityCard, { global })
    const headacheInD = () => disability.findAllComponents(DodoExaminationItem).find(item => item.props('id') === 'headache')
    expect(wrapper.findComponent(SampleInjuries).exists()).toBe(false)
    const injury = optionalToggle(wrapper, 'stu-head-injury')
    expect(wrapper.findAll('[data-examination="stu-headache"]')).toHaveLength(0)
    expect(headacheInD()).toBeDefined()
    expect(injury.find('.examination-inactive').exists()).toBe(true)
    expect(toggle(wrapper, 'stu-wound-pain')).toBeUndefined()
    await injury.get('.activate-examination').trigger('click')
    await nextTick()
    let headache = optionalToggle(wrapper, 'stu-headache')
    expect(wrapper.findAll('[data-examination="stu-headache"]')).toHaveLength(1)
    expect(headacheInD()).toBeUndefined()
    expect(headache.find('.examination-inactive').exists()).toBe(true)
    expect(headache.findComponent(DodoBlockSourceShortcut).exists()).toBe(false)
    expect(store.doku.sampler.symptoms.trauma.head.isInjured).toBe(true)
    expect(injury.find('.activate-examination').exists()).toBe(false)
    expect(injury.getComponent(DodoInputToggle).props('modelValue')).toBe(true)
    expect(wrapper.findAll('ion-item-divider-stub').map(divider => divider.text())).toEqual(['SHT'])
    expect(wrapper.findComponent(SampleInjuries).exists()).toBe(false)
    const initiallyUnconscious = toggle(wrapper, 'stu-initially-unconscious')
    expect(wrapper.get('ion-item-divider-stub').element.compareDocumentPosition(headache.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(headache.element.compareDocumentPosition(initiallyUnconscious.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(initiallyUnconscious.props('modelValue')).toBe(false)
    expect(initiallyUnconscious.props('lines')).toBe('full')
    expect(initiallyUnconscious.find('.activate-examination').exists()).toBe(false)
    initiallyUnconscious.vm.$emit('update:modelValue', true)
    select(wrapper, 'Amnesie')!.vm.$emit('update:modelValue', 'retrograd')
    await headache.get('.activate-examination').trigger('click')
    await nextTick()
    expect(store.doku.sampler.symptoms.trauma.head.wasInitiallyUnconscious).toBe(true)
    initiallyUnconscious.vm.$emit('update:modelValue', false)
    await nextTick()
    expect(store.doku.sampler.symptoms.trauma.head.wasInitiallyUnconscious).toBe(false)
    expect(store.doku.stu.head.documentNegatives.initiallyUnconscious).toBe(true)
    expect(store.stuResult.regions.head.text).toContain('initial nicht bewusstlos')
    expect(store.doku.sampler.symptoms.trauma.head.Amnesia).toBe('retrograd')
    expect(store.doku.xabcDe.headache).toBe(true)
    expect(store.doku.xabcDe.assessment.headache).toBe('active')
    expect(headache.find('.activate-examination').exists()).toBe(false)
    expect(headache.getComponent(DodoInputToggle).props('modelValue')).toBe(true)
    expect(wrapper.getComponent(DodoBlockSourceShortcut).props('source')).toBe('kopfschmerz')
    const woundPain = toggle(wrapper, 'stu-wound-pain')
    expect(woundPain.text()).toContain('Schmerzen nur im Wundbereich')
    expect(woundPain.props('modelValue')).toBe(false)
    expect(headache.element.nextElementSibling).toBe(woundPain.element)
    expect(woundPain.find('.activate-examination').exists()).toBe(false)
    const details = store.doku.textAreaBlocks.kopfschmerz.details
    Object.assign(details, { location: ['Stirn'], side: 'links', quality: ['stechend'] })
    const headacheForm = shallowMount(BlockKopfschmerzCard, { global })
    const locationChip = (label: string) => headacheForm.findAllComponents(DodoToggleChip).find(chip => chip.text() === label)!
    woundPain.vm.$emit('update:modelValue', true)
    await nextTick()
    expect(details).toMatchObject({ location: [WOUND_LOCATION], side: 'links', quality: ['stechend'] })
    expect(locationChip(WOUND_LOCATION).props('modelValue')).toBe(true)
    locationChip(WOUND_LOCATION).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(woundPain.props('modelValue')).toBe(false)
    locationChip(WOUND_LOCATION).vm.$emit('update:modelValue', true)
    await nextTick()
    expect(woundPain.props('modelValue')).toBe(true)
    details.location = [WOUND_LOCATION, 'Stirn']
    woundPain.vm.$emit('update:modelValue', false)
    await nextTick()
    expect(details).toMatchObject({ location: ['Stirn'], side: 'links', quality: ['stechend'] })
    expect(locationChip(WOUND_LOCATION).props('modelValue')).toBe(false)
    locationChip('Gesamter Kopf').vm.$emit('update:modelValue', true)
    await nextTick()
    expect(toggle(wrapper, 'stu-wound-pain')).toBeUndefined()
    locationChip('Gesamter Kopf').vm.$emit('update:modelValue', false)
    await nextTick()
    expect(toggle(wrapper, 'stu-wound-pain').props('modelValue')).toBe(false)
    locationChip(WOUND_LOCATION).vm.$emit('update:modelValue', true)
    details.side = 'links'
    injury.getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(wrapper.findAll('ion-item-divider-stub')).toHaveLength(0)
    expect(toggle(wrapper, 'stu-initially-unconscious')).toBeUndefined()
    expect(wrapper.findAll('[data-examination="stu-headache"]')).toHaveLength(0)
    expect(toggle(wrapper, 'stu-wound-pain')).toBeUndefined()
    expect(headacheInD()!.getComponent(DodoInputToggle).props('modelValue')).toBe(true)
    expect(details).toMatchObject({ location: [WOUND_LOCATION], side: 'links', quality: ['stechend'] })
    expect(locationChip(WOUND_LOCATION).props('modelValue')).toBe(true)
    await injury.get('.activate-examination').trigger('click')
    headache = optionalToggle(wrapper, 'stu-headache')
    expect(wrapper.findAll('[data-examination="stu-headache"]')).toHaveLength(1)
    expect(headacheInD()).toBeUndefined()
    expect(headache.props('modelValue')).toBe(true)
    expect(headache.getComponent(DodoBlockSourceShortcut).props('source')).toBe('kopfschmerz')
    expect(toggle(wrapper, 'stu-wound-pain').props('modelValue')).toBe(true)
    expect(details).toMatchObject({ location: [WOUND_LOCATION], side: 'links', quality: ['stechend'] })
    expect(wrapper.get('ion-item-divider-stub').element.compareDocumentPosition(headache.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(headache.element.compareDocumentPosition(toggle(wrapper, 'stu-initially-unconscious').element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    store.doku.stu.head.documentNegatives.headache = true
    headache.getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(store.doku.xabcDe.headache).toBe(false)
    expect(store.doku.textAreaBlocks.kopfschmerz.details.location).toEqual([])
    expect(store.doku.stu.head.documentNegatives.headache).toBe(false)
    expect(store.stuResult.regions.head.text).not.toContain('keine Kopfschmerzen')
    expect(headache.find('.examination-inactive').exists()).toBe(true)
    expect(headache.find('.activate-examination').exists()).toBe(true)
    expect(headache.findComponent(DodoBlockSourceShortcut).exists()).toBe(false)
    expect(toggle(wrapper, 'stu-wound-pain')).toBeUndefined()

    store.doku.stu.injuries.push({ region: 'head', kinds: ['Wunde'], description: 'Stirn' })
    store.doku.stu.head.documentNegatives.injuryPlausible = true
    injury.getComponent(DodoInputToggle).vm.$emit('update:modelValue', false)
    await nextTick()
    expect(wrapper.findComponent(SampleInjuries).exists()).toBe(false)
    expect(store.doku.stu.injuries[0].description).toBe('Stirn')
    expect(store.doku.stu.head.documentNegatives.injuryPlausible).toBe(false)
    expect(injury.find('.examination-inactive').exists()).toBe(true)
    expect(injury.find('.activate-examination').exists()).toBe(true)
    expect(wrapper.findAll('ion-item-divider-stub')).toHaveLength(0)
    expect(store.stuResult.regions.head.text).not.toContain('keine plausible Kopfverletzung')
    expect(optionalToggle(wrapper, 'stu-headache')).toBeUndefined()
    expect(headacheInD()).toBeDefined()
  })

  test('offers anisocoria in the relocated SHT controls for non-verbal patients', async () => {
    const store = useDokuStore()
    store.doku.sampler.symptoms.trauma.head.isInjured = true
    const wrapper = shallowMount(StuHead, { global })
    expect(select(wrapper, 'Anisokorie')).toBeUndefined()
    store.setFlavor('non_verbal', true)
    await nextTick()
    select(wrapper, 'Anisokorie')!.vm.$emit('update:modelValue', 'li_gt_re')
    await nextTick()
    expect(store.doku.sampler.symptoms.trauma.head.Anisocoria).toBe('li_gt_re')
    expect(store.doku.sampler.symptoms.trauma.head.hasSHTIndicators).toBe(true)
  })
})

describe('STU head injuries and relocation', () => {
  function mountInjuries() {
    const setFocus = vi.fn()
    const wrapper = shallowMount(SampleInjuries, {
      global: { ...global, stubs: { ...global.stubs,
        IonModal: { props: ['isOpen'], template: '<div v-if="isOpen"><slot /></div>' },
        DodoInputText: {
          name: 'DodoInputText', props: ['modelValue'], emits: ['update:modelValue'],
          methods: { setFocus }, template: '<input />',
        },
      } },
    })
    return { wrapper, setFocus }
  }

  test('adds head examples, saves edits, discards drafts and deletes injuries from the symptoms list', async () => {
    const store = useDokuStore()
    store.doku.sampler.symptoms.trauma.head.isInjured = true
    const { wrapper, setFocus } = mountInjuries()
    expect(wrapper.findAll('[data-injury-entry]')).toHaveLength(0)
    await wrapper.get('[data-injury-add]').trigger('click')
    expect(store.doku.stu.injuries).toEqual([])
    const example = (label: string) => wrapper.findAll('[data-head-injury-example]').find(chip => chip.text() === label)!
    expect(example('Hämatom').attributes('color')).toBe('success')
    expect(example('KoPlaWu').attributes('color')).toBe('danger')
    await example('KoPlaWu').trigger('click')
    await flushPromises()
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('KoPlaWu')
    expect(wrapper.findAll('[data-head-injury-example]')).toHaveLength(0)
    expect(setFocus).toHaveBeenCalled()
    expect(store.doku.stu.injuries).toEqual([])
    wrapper.findAllComponents(DodoToggleChip).find(chip => chip.text() === 'Blutung')!.vm.$emit('update:modelValue', true)
    await wrapper.get('[data-injury-save]').trigger('click')
    expect(store.doku.stu.injuries).toEqual([{ region: 'head', kinds: ['Wunde', 'Blutung'], description: 'KoPlaWu' }])
    expect(wrapper.get('[data-injury-entry]').text()).toContain('KoPlaWu')
    expect(store.stuResult.regions.head.text).toContain('Wunde, Blutung: KoPlaWu')
    await wrapper.get('[data-injury-entry]').trigger('click')
    wrapper.getComponent(DodoInputText).vm.$emit('update:modelValue', 'Verwerfen')
    await wrapper.get('[data-injury-cancel]').trigger('click')
    expect(store.doku.stu.injuries[0].description).toBe('KoPlaWu')
    await wrapper.get('[data-injury-entry]').trigger('click')
    wrapper.getComponent(DodoInputText).vm.$emit('update:modelValue', 'KoPlaWu Stirn')
    await wrapper.get('[data-injury-save]').trigger('click')
    expect(store.doku.stu.injuries[0]).toEqual({ region: 'head', kinds: ['Wunde', 'Blutung'], description: 'KoPlaWu Stirn' })
    expect(wrapper.get('[data-injury-entry]').text()).toContain('KoPlaWu Stirn')
    await wrapper.get('[data-injury-entry]').trigger('click')
    await wrapper.get('[data-injury-delete]').trigger('click')
    expect(store.doku.stu.injuries).toEqual([])
    expect(wrapper.findAll('[data-injury-entry]')).toHaveLength(0)
    await wrapper.get('[data-injury-add]').trigger('click')
    await example('Hämatom').trigger('click')
    await wrapper.get('[data-injury-save]').trigger('click')
    expect(store.doku.stu.injuries).toEqual([{ region: 'head', kinds: ['Prellmarke'], description: 'Hämatom' }])
    await wrapper.get('[data-injury-add]').trigger('click')
    wrapper.getComponent(DodoInputText).vm.$emit('update:modelValue', 'Nicht hinzufügen')
    await wrapper.get('[data-injury-cancel]').trigger('click')
    expect(store.doku.stu.injuries).toHaveLength(1)
    expect(wrapper.findAll('[data-injury-entry]')).toHaveLength(1)
  })

  test('offers examples only for empty head or unassigned drafts with an active manual or implicit trauma hint', async () => {
    const store = useDokuStore()
    const { wrapper } = mountInjuries()
    const examples = () => wrapper.findAll('[data-head-injury-example]')
    await wrapper.get('[data-injury-add]').trigger('click')
    expect(examples()).toHaveLength(0)
    store.setHeadache(true)
    await nextTick()
    expect(examples()).toHaveLength(0)
    store.doku.sampler.symptoms.trauma.head.isInjured = true
    await nextTick()
    expect(examples()).toHaveLength(2)
    select(wrapper, 'Körperregion')!.vm.$emit('update:modelValue', 'thorax')
    await nextTick()
    expect(examples()).toHaveLength(0)
    select(wrapper, 'Körperregion')!.vm.$emit('update:modelValue', 'head')
    wrapper.getComponent(DodoInputText).vm.$emit('update:modelValue', '  ')
    await nextTick()
    expect(examples()).toHaveLength(2)
    wrapper.getComponent(DodoInputText).vm.$emit('update:modelValue', 'Bestehender Text')
    await nextTick()
    expect(examples()).toHaveLength(0)
    wrapper.getComponent(DodoInputText).vm.$emit('update:modelValue', '')
    store.doku.sampler.symptoms.trauma.head.isInjured = false
    await nextTick()
    expect(examples()).toHaveLength(0)
    store.doku.stu.head.ear.value.right = 'bloody'
    await nextTick()
    expect(examples()).toHaveLength(2)
    expect(store.doku.sampler.symptoms.trauma.head.isInjured).toBe(false)
    store.setFlavor('trauma', false)
    await nextTick()
    expect(examples()).toHaveLength(0)
    store.setFlavor('trauma', true)
    await nextTick()
    expect(examples()).toHaveLength(2)
    expect(store.doku.stu.injuries).toEqual([])
  })

  test('keeps saved and legacy injuries in symptoms and removes all STU injury editor entries', async () => {
    const store = useDokuStore()
    const existing = { region: 'head' as const, kinds: ['Wunde', 'Blutung'], description: 'Platzwunde Stirn' }
    const thorax = { region: 'thorax' as const, kinds: ['Wunde'], description: 'Thorax rechts' }
    store.doku.stu.injuries.push(existing, thorax)
    store.doku.sampler.symptoms.trauma.injuries.push('Alte freie Verletzungsbeschreibung')
    const { wrapper } = mountInjuries()
    const entries = () => wrapper.findAll('[data-injury-entry]')
    expect(entries()).toHaveLength(3)
    for (const description of ['Platzwunde Stirn', 'Thorax rechts', 'Alte freie Verletzungsbeschreibung']) {
      expect(wrapper.text()).toContain(description)
    }
    await entries()[0].trigger('click')
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('Platzwunde Stirn')
    expect(select(wrapper, 'Körperregion')!.props('modelValue')).toBe('head')
    await wrapper.get('[data-injury-cancel]').trigger('click')
    expect(store.doku.stu.injuries).toEqual([existing, thorax])
    expect(store.stuResult.regions.head.text).toContain('Wunde, Blutung: Platzwunde Stirn')
    await entries()[2].trigger('click')
    expect(select(wrapper, 'Körperregion')).toBeUndefined()
    expect(wrapper.getComponent(DodoInputText).props('modelValue')).toBe('Alte freie Verletzungsbeschreibung')
    wrapper.getComponent(DodoInputText).vm.$emit('update:modelValue', 'Präzisierte Altverletzung')
    await wrapper.get('[data-injury-save]').trigger('click')
    expect(store.doku.sampler.symptoms.trauma.injuries).toEqual(['Präzisierte Altverletzung'])
    expect(store.doku.stu.injuries).toEqual([existing, thorax])
    await entries()[2].trigger('click')
    await wrapper.get('[data-injury-delete]').trigger('click')
    expect(store.doku.sampler.symptoms.trauma.injuries).toEqual([])
    expect(store.doku.stu.injuries).toEqual([existing, thorax])
    const card = shallowMount(StuCard, { global })
    expect(card.findComponent(SampleInjuries).exists()).toBe(false)
    expect(card.find('[data-stu-injuries]').exists()).toBe(false)
    expect(shallowMount(StuHead, { global }).findComponent(SampleInjuries).exists()).toBe(false)
    const symptoms = shallowMount(SampleSymptomsCard, { global })
    expect(symptoms.findComponent(SampleInjuries).exists()).toBe(true)
    store.setFlavor('trauma', false)
    await nextTick()
    expect(symptoms.findComponent(SampleInjuries).exists()).toBe(false)
    expect(store.doku.stu.injuries).toEqual([existing, thorax])
  })

  test('keeps headache in D until manual or implicit head trauma makes it part of STU', async () => {
    const store = useDokuStore()
    const symptoms = shallowMount(SampleSymptomsTrauma, { global })
    expect(symptoms.find('.stu-head').exists()).toBe(false)
    expect(symptoms.text()).not.toContain('Kopftrauma plausibel')
    expect(symptoms.text()).toContain('Wirbelsäule')
    const disability = shallowMount(AbcdeDisabilityCard, { global })
    const head = shallowMount(StuHead, { global })
    const card = shallowMount(StuCard, { global })
    const headSummary = () => card.get('[data-stu-region="head"]').getComponent(DodoItemModal).props('state')
    const headacheInD = () => disability.findAllComponents(DodoExaminationItem).find(item => item.props('id') === 'headache')
    const expectHeadacheLocation = (inStu: boolean) => {
      expect(Boolean(headacheInD())).toBe(!inStu)
      expect(Boolean(optionalToggle(head, 'stu-headache'))).toBe(inStu)
      expect(head.findAll('[data-examination="stu-headache"]').length + disability.findAll('[data-examination="headache"]').length).toBe(1)
    }
    expectHeadacheLocation(false)
    headacheInD()!.vm.$emit('select')
    const details = store.doku.textAreaBlocks.kopfschmerz.details
    Object.assign(details, { location: [WOUND_LOCATION], side: 'rechts', quality: ['stechend'] })
    await nextTick()
    expectHeadacheLocation(false)
    expect(store.doku.sampler.symptoms.trauma.head.isInjuryPlausible).toBe(false)
    expect(toggle(head, 'stu-wound-pain')).toBeUndefined()
    expect(headSummary()).not.toContain('Kopfschmerzen')
    const ears = head.getComponent(DodoInputSelectLR)
    ears.vm.$emit('update:left', 'bloody')
    await nextTick()
    expectHeadacheLocation(true)
    expect(store.doku.sampler.symptoms.trauma.head.isInjured).toBe(false)
    expect(optionalToggle(head, 'stu-headache').props('modelValue')).toBe(true)
    expect(toggle(head, 'stu-wound-pain').props('modelValue')).toBe(true)
    expect(details).toMatchObject({ location: [WOUND_LOCATION], side: 'rechts', quality: ['stechend'] })
    expect(headSummary()).toContain('Kopfschmerzen')
    head.getComponent(DodoInputSelectLR).vm.$emit('update:left', 'none')
    await nextTick()
    expect(store.doku.stu.head.ear.value.left).toBe('none')
    expect(store.doku.sampler.symptoms.trauma.head.isInjuryPlausible).toBe(false)
    expectHeadacheLocation(false)
    expect(headacheInD()!.getComponent(DodoInputToggle).props('modelValue')).toBe(true)
    expect(toggle(head, 'stu-wound-pain')).toBeUndefined()
    expect(details).toMatchObject({ location: [WOUND_LOCATION], side: 'rechts', quality: ['stechend'] })
    expect(headSummary()).not.toContain('Kopfschmerzen')
    await optionalToggle(head, 'stu-head-injury').get('.activate-examination').trigger('click')
    expectHeadacheLocation(true)
    expect(headSummary()).toContain('Kopfschmerzen')
    store.setFlavor('trauma', false)
    await nextTick()
    expect(headacheInD()).toBeDefined()
    store.setFlavor('trauma', true)
    await nextTick()
    expectHeadacheLocation(true)
  })
})
