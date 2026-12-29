import { IonButton, IonCheckbox, IonChip, IonItem, IonModal, IonPopover, IonSearchbar } from '@ionic/vue'
import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import DodoInputRedflags from '@/components/inputs/DodoInputRedflags.vue'
import DodoToggleGroup from '@/components/inputs/DodoToggleGroup.vue'
import { DATA_Scenarios, DATA_Signals, DATA_Subscenarios } from '@/data/redflags'
import { TreatmentRedflags } from '@/types/protocol/treatment/treatmentRedflags'
import TaskRedflagsCard from '@/views/doku/tasks/TaskRedflagsCard.vue'
import { useDokuStore } from '@/store/doku'
import { tryScrollingToBottom } from '@/utils/input'

vi.mock('@/utils/input', () => ({ tryScrollingToBottom: vi.fn() }))

enableAutoUnmount(afterEach)
const mountInput = (model = new TreatmentRedflags()) => {
  model.noTransportType ||= 'BvO'
  return shallowMount(DodoInputRedflags, {
    props: { modelValue: model },
    global: { renderStubDefaultSlot: true, stubs: { DodoToggleChip: false } },
  })
}
type Wrapper = ReturnType<typeof mountInput>
const modal = (wrapper: Wrapper) => wrapper.getComponent(IonModal)
const popover = (wrapper: Wrapper) => wrapper.getComponent(IonPopover)
const entries = (wrapper: Wrapper) => modal(wrapper).findAllComponents(IonItem).filter(item => item.find('h3').exists())
const entryName = (item: ReturnType<typeof entries>[number]) => item.get('h3').element.firstChild!.textContent!.trim()
const names = (wrapper: Wrapper) => entries(wrapper).map(entryName)
const update = async (wrapper: Wrapper) => {
  const value = wrapper.emitted('update:modelValue')!.at(-1)![0] as TreatmentRedflags
  await wrapper.setProps({ modelValue: value })
  return value
}
const choose = async (wrapper: Wrapper, name: string) => {
  if (!modal(wrapper).props('isOpen')) await open(wrapper)
  await entries(wrapper).find(item => entryName(item) === name)!.trigger('click')
  const value = await update(wrapper)
  if (!modal(wrapper).props('isOpen')) {
    modal(wrapper).vm.$emit('didDismiss')
    await nextTick()
  }
  return value
}
const finish = async (wrapper: Wrapper) => {
  await popover(wrapper).getComponent(IonButton).trigger('click')
  popover(wrapper).vm.$emit('didDismiss')
  await nextTick()
  modal(wrapper).vm.$emit('didDismiss')
  await nextTick()
}
const open = (wrapper: Wrapper) => wrapper.findAllComponents(IonButton).find(button => button.text() === 'RedFlags hinzufügen')!.trigger('click')
const parent = DATA_Scenarios.find(entry => entry.id === 'synkope-bvo')!
const orthostatic = DATA_Subscenarios.find(entry => entry.id === 'synkope-bvo-orthostatisch')!.name
const vasovagal = DATA_Subscenarios.find(entry => entry.id === 'synkope-bvo-vasovagal')!.name
const childChip = (wrapper: Wrapper, name: string) => wrapper.get(`.subscenario-chip[aria-label="${name}"]`)
const activeChildren = (wrapper: Wrapper) => wrapper.findAll('.subscenario-chip[aria-pressed="true"]').map(chip => chip.text())

describe('RedFlags scenario selection', () => {
  test('adds a parent immediately and edits its children live without dismissing the picker', async () => {
    const model = new TreatmentRedflags()
    model.removedMinorSignalIds = ['neuro__leichter_lageschwindel']
    const wrapper = mountInput(model)
    let value = await choose(wrapper, parent.name)
    expect(value.scenarioSelections).toEqual([{ scenarioId: 'synkope-bvo', subscenarioMode: 'all', subscenarioIds: [] }])
    expect(model.scenarioSelections).toEqual([])
    expect(modal(wrapper).props('isOpen')).toBe(true)
    expect(popover(wrapper).props('isOpen')).toBe(true)
    expect(popover(wrapper).attributes('role')).toBe('dialog')
    expect(popover(wrapper).props('dismissOnSelect')).toBe(false)
    expect(popover(wrapper).get('h2').text()).toBe(parent.name)
    const checkboxes = popover(wrapper).findAllComponents(IonCheckbox)
    expect(checkboxes.map(checkbox => checkbox.text())).toEqual([orthostatic, vasovagal])
    expect(checkboxes.map(checkbox => checkbox.props('checked'))).toEqual([true, true])
    checkboxes[0].vm.$emit('ionChange', { detail: { checked: false } })
    value = await update(wrapper)
    expect(value.scenarioSelections[0]).toEqual({ scenarioId: 'synkope-bvo', subscenarioMode: 'selected', subscenarioIds: ['synkope-bvo-vasovagal'] })
    expect(activeChildren(wrapper)).toEqual([vasovagal])
    expect(value.getRedflagBlock()).not.toContain('Orthostatische Synkope')
    expect(value.getRedflagBlock()).toContain('Vasovagale Synkope')
    checkboxes[1].vm.$emit('ionChange', { detail: { checked: false } })
    value = await update(wrapper)
    expect(value.scenarioSelections[0]).toEqual({ scenarioId: 'synkope-bvo', subscenarioMode: 'selected', subscenarioIds: [] })
    expect(value.getResolvedContent().majorSignals.length).toBeGreaterThan(0)
    expect(value.getRedflagBlock()).not.toContain('Vasovagale Synkope')
    expect(activeChildren(wrapper)).toEqual([])
    checkboxes[0].vm.$emit('ionChange', { detail: { checked: true } })
    value = await update(wrapper)
    expect(activeChildren(wrapper)).toEqual([orthostatic])
    expect(value.getRedflagBlock()).toContain('Orthostatische Synkope')
    expect(value.removedMinorSignalIds).toEqual(model.removedMinorSignalIds)
    expect(value.getResolvedContent().minorSignals.some(signal => signal.id === 'neuro__leichter_lageschwindel')).toBe(false)
    expect(wrapper.emitted('selection-open-change')).toEqual([[true]])
    await finish(wrapper)
    expect(modal(wrapper).props('isOpen')).toBe(false)
    expect(popover(wrapper).props('isOpen')).toBe(false)
    expect(wrapper.emitted('selection-open-change')).toEqual([[true], [false]])
    expect(wrapper.emitted('update:modelValue')).toHaveLength(4)
    expect(activeChildren(wrapper)).toEqual([orthostatic])
    await choose(wrapper, parent.name)
    expect(popover(wrapper).props('isOpen')).toBe(true)
    expect(activeChildren(wrapper)).toEqual([orthostatic, vasovagal])
    expect(wrapper.props('modelValue').scenarioSelections).toHaveLength(1)
  })

  test.each(['popover-first', 'modal-first'])('ends the session only after both overlays dismiss (%s)', async order => {
    const wrapper = mountInput()
    await choose(wrapper, parent.name)
    await entries(wrapper).find(item => entryName(item) === orthostatic)!.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    const first = order === 'popover-first' ? popover(wrapper) : modal(wrapper)
    const last = order === 'popover-first' ? modal(wrapper) : popover(wrapper)
    first.vm.$emit('willDismiss')
    first.vm.$emit('didDismiss')
    await nextTick()
    expect(modal(wrapper).props('isOpen')).toBe(false)
    expect(popover(wrapper).props('isOpen')).toBe(false)
    expect(wrapper.emitted('selection-open-change')).toEqual([[true]])
    await open(wrapper)
    expect(modal(wrapper).props('isOpen')).toBe(false)
    last.vm.$emit('didDismiss')
    await nextTick()
    expect(wrapper.emitted('selection-open-change')).toEqual([[true], [false]])
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect(activeChildren(wrapper)).toEqual([orthostatic, vasovagal])
    await open(wrapper)
    expect(modal(wrapper).props('isOpen')).toBe(true)
    expect(popover(wrapper).props('isOpen')).toBe(false)
  })

  test('does not focus the searchbar over the child popover', async () => {
    vi.useFakeTimers()
    try {
      const wrapper = mountInput()
      const setFocus = vi.fn()
      Object.assign(modal(wrapper).getComponent(IonSearchbar).element, { setFocus })
      await open(wrapper)
      modal(wrapper).vm.$emit('didPresent')
      await choose(wrapper, parent.name)
      await vi.advanceTimersByTimeAsync(300)
      expect(setFocus).not.toHaveBeenCalled()
      await finish(wrapper)
      await open(wrapper)
      modal(wrapper).vm.$emit('didPresent')
      await vi.advanceTimersByTimeAsync(300)
      expect(setFocus).toHaveBeenCalledOnce()
    } finally {
      vi.useRealTimers()
    }
  })

  test('closes stale overlays if the selected parent is removed externally', async () => {
    const wrapper = mountInput()
    await choose(wrapper, parent.name)
    const replacement = new TreatmentRedflags()
    replacement.noTransportType = 'BvO'
    await wrapper.setProps({ modelValue: replacement })
    expect(modal(wrapper).props('isOpen')).toBe(false)
    expect(popover(wrapper).props('isOpen')).toBe(false)
  })

  test('keeps editing the active parent when another selection changes its index', async () => {
    const wrapper = mountInput()
    const value = await choose(wrapper, parent.name)
    const otherSelection = { scenarioId: 'synkope-verweigerung', subscenarioMode: 'all' as const, subscenarioIds: [] }
    await wrapper.setProps({ modelValue: Object.assign(new TreatmentRedflags(), value, {
      scenarioSelections: [otherSelection, ...value.scenarioSelections],
    }) })
    popover(wrapper).findAllComponents(IonCheckbox)[0].vm.$emit('ionChange', { detail: { checked: false } })
    const updated = await update(wrapper)
    expect(updated.scenarioSelections).toEqual([
      otherSelection,
      { scenarioId: parent.id, subscenarioMode: 'selected', subscenarioIds: ['synkope-bvo-vasovagal'] },
    ])
    expect(popover(wrapper).props('isOpen')).toBe(true)
  })

  test('directly selects and extends children, then deactivates all while retaining the parent', async () => {
    const wrapper = mountInput()
    await open(wrapper)
    expect(entries(wrapper).find(item => entryName(item) === parent.name)!.find('p').exists()).toBe(false)
    expect(entries(wrapper).find(item => entryName(item) === 'Orthostatische Synkope')!.get('p').text())
      .toBe(`Unterfall von ${parent.name}`)
    let value = await choose(wrapper, 'Orthostatische Synkope')
    expect(value.scenarioSelections).toEqual([{ scenarioId: 'synkope-bvo', subscenarioMode: 'selected', subscenarioIds: ['synkope-bvo-orthostatisch'] }])
    expect(modal(wrapper).props('isOpen')).toBe(false)
    expect(popover(wrapper).props('isOpen')).toBe(false)
    expect(wrapper.get('.scenario-chip').text()).toContain(parent.name)
    expect(wrapper.findAll('.subscenario-chip').map(chip => chip.text())).toEqual([orthostatic, vasovagal])
    expect(activeChildren(wrapper)).toEqual([orthostatic])
    expect(value.getRedflagBlock()).not.toContain('Vasovagale Synkope')
    await open(wrapper)
    value = await choose(wrapper, vasovagal)
    expect(value.scenarioSelections[0].subscenarioIds).toHaveLength(2)
    expect(wrapper.get('.scenario-chip').text()).toContain('alle Unterfälle')
    await childChip(wrapper, orthostatic).trigger('click')
    value = await update(wrapper)
    expect(value.scenarioSelections[0].subscenarioIds).toEqual(['synkope-bvo-vasovagal'])
    await childChip(wrapper, vasovagal).trigger('click')
    value = await update(wrapper)
    expect(value.scenarioSelections[0].subscenarioIds).toEqual([])
    expect(value.scenarioSelections[0].subscenarioMode).toBe('selected')
    expect(wrapper.get('.scenario-chip').text()).not.toContain('alle Unterfälle')
    expect(activeChildren(wrapper)).toEqual([])
    expect(wrapper.findAll('.subscenario-chip')).toHaveLength(2)
    expect(value.getRedflagBlock()).not.toContain('Orthostatische Synkope')
    expect(value.getRedflagBlock()).not.toContain('Vasovagale Synkope')
    expect(value.getResolvedContent().majorSignals.length).toBeGreaterThan(0)
    expect(wrapper.find('.scenario-requirements').exists()).toBe(false)
    expect(names(wrapper)).toContain(parent.name)
    await childChip(wrapper, orthostatic).trigger('click')
    value = await update(wrapper)
    expect(activeChildren(wrapper)).toEqual([orthostatic])
    expect(value.getRedflagBlock()).toContain('Orthostatische Synkope')
    expect(wrapper.find('.scenario-requirements').exists()).toBe(false)
    await wrapper.get('.scenario-chip').trigger('click')
    value = await update(wrapper)
    expect(value.scenarioSelections).toEqual([])
    expect(wrapper.find('.scenario-chip').exists()).toBe(false)
    expect(wrapper.find('.subscenario-chip').exists()).toBe(false)
  })

  test('narrows a generic parent and can explicitly select all again without duplicates', async () => {
    const wrapper = mountInput()
    await choose(wrapper, parent.name)
    expect(activeChildren(wrapper)).toEqual([orthostatic, vasovagal])
    expect(wrapper.get('.scenario-chip').text()).toContain('alle Unterfälle')
    expect(names(wrapper)).not.toContain(parent.name)
    await finish(wrapper)
    await choose(wrapper, 'Orthostatische Synkope')
    expect(wrapper.get('.scenario-chip').text()).not.toContain('alle Unterfälle')
    expect(names(wrapper)).toContain(parent.name)
    const value = await choose(wrapper, parent.name)
    expect(value.scenarioSelections).toEqual([{ scenarioId: 'synkope-bvo', subscenarioMode: 'all', subscenarioIds: [] }])
    expect(activeChildren(wrapper)).toEqual([orthostatic, vasovagal])
  })

  test('toggles an unrestricted parent immutably with mouse, Enter and Space', async () => {
    const model = new TreatmentRedflags()
    model.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioIds: [] }]
    const wrapper = mountInput(model)
    expect(activeChildren(wrapper)).toEqual([orthostatic, vasovagal])
    const chip = childChip(wrapper, orthostatic)
    expect(chip.attributes('role')).toBe('button')
    expect(chip.attributes('tabindex')).toBe('0')
    expect(chip.classes()).toContain('DdToggleChip--bold')
    expect(chip.find('ion-icon-stub').exists()).toBe(true)
    await chip.trigger('click')
    let value = await update(wrapper)
    expect(value.scenarioSelections[0]).toEqual({ scenarioId: 'synkope-bvo', subscenarioMode: 'selected', subscenarioIds: ['synkope-bvo-vasovagal'] })
    expect(model.scenarioSelections).toEqual([{ scenarioId: 'synkope-bvo', subscenarioIds: [] }])
    expect(chip.attributes('aria-pressed')).toBe('false')
    expect(chip.classes()).toContain('DdToggleChip--inactive')
    expect(chip.find('ion-icon-stub').exists()).toBe(false)
    expect(wrapper.get('.scenario-chip').text()).not.toContain('alle Unterfälle')
    await chip.trigger('keydown', { key: 'Enter' })
    value = await update(wrapper)
    expect(activeChildren(wrapper)).toEqual([orthostatic, vasovagal])
    expect(value.scenarioSelections[0].subscenarioIds).toEqual(['synkope-bvo-orthostatisch', 'synkope-bvo-vasovagal'])
    expect(wrapper.get('.scenario-chip').text()).toContain('alle Unterfälle')
    await chip.trigger('keydown', { key: ' ' })
    await update(wrapper)
    expect(activeChildren(wrapper)).toEqual([vasovagal])
    await chip.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:modelValue')).toHaveLength(3)
  })

  test('can select a child or restore all children from an explicitly empty selection', async () => {
    const model = new TreatmentRedflags()
    model.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioMode: 'selected', subscenarioIds: [] }]
    const wrapper = mountInput(model)
    expect(names(wrapper)).toEqual(expect.arrayContaining([parent.name, orthostatic, vasovagal]))
    await choose(wrapper, orthostatic)
    expect(activeChildren(wrapper)).toEqual([orthostatic])
    expect(names(wrapper)).not.toContain(orthostatic)
    await childChip(wrapper, orthostatic).trigger('click')
    await update(wrapper)
    await choose(wrapper, parent.name)
    expect(activeChildren(wrapper)).toEqual([orthostatic, vasovagal])
  })

  test('toggles only the selected parent and preserves manual signal exclusions', async () => {
    const model = new TreatmentRedflags()
    model.scenarioSelections = [
      { scenarioId: 'synkope-bvo', subscenarioMode: 'all', subscenarioIds: [] },
      { scenarioId: 'synkope-verweigerung', subscenarioIds: [] },
    ]
    model.removedMinorSignalIds = ['neuro__leichter_lageschwindel']
    const wrapper = mountInput(model)
    await childChip(wrapper, orthostatic).trigger('click')
    await update(wrapper)
    await childChip(wrapper, orthostatic).trigger('click')
    const value = await update(wrapper)
    expect(value.scenarioSelections[1]).toEqual(model.scenarioSelections[1])
    expect(value.removedMinorSignalIds).toEqual(model.removedMinorSignalIds)
    expect(value.getResolvedContent().minorSignals.some(signal => signal.id === 'neuro__leichter_lageschwindel')).toBe(false)
  })

  test('searches children, parent names and categories while applying the inherited application', async () => {
    const wrapper = mountInput()
    const search = modal(wrapper).getComponent(IonSearchbar)
    await search.setValue(parent.name)
    expect(names(wrapper)).toEqual(expect.arrayContaining([parent.name, 'Orthostatische Synkope', vasovagal]))
    await search.setValue('orthostatisch')
    expect(names(wrapper)).toContain('Orthostatische Synkope')
    const model = new TreatmentRedflags()
    model.noTransportType = 'Verweigerung'
    await wrapper.setProps({ modelValue: model })
    expect(names(wrapper)).not.toContain('Orthostatische Synkope')
    await search.setValue('neuro')
    expect(names(wrapper)).toContain(DATA_Scenarios.find(entry => entry.id === 'synkope-verweigerung')!.name)
    await search.setValue('zzzzzzzz')
    expect(modal(wrapper).text()).toContain('Keine Ergebnisse gefunden')
  })

  test('removes inherited and custom contributions together, restores a signal and toggles minor text', async () => {
    const model = new TreatmentRedflags()
    model.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioIds: [] }]
    const signal = DATA_Signals.find(entry => entry.id === 'pulmo__neue_luftnot')!
    model.choosenSignals = [signal]
    const wrapper = mountInput(model)
    const chips = () => wrapper.findAllComponents(IonChip).filter(chip => chip.text() === signal.text)
    expect(chips()).toHaveLength(1)
    await chips()[0].trigger('click')
    let value = await update(wrapper)
    expect(value.getRedflagBlock()).not.toContain(signal.text)
    expect(chips()).toHaveLength(0)
    expect(model.choosenSignals).toEqual([signal])
    expect(model.removedMajorSignalIds).toEqual([])
    expect(value.removedMajorSignals).toEqual([])
    await open(wrapper)
    modal(wrapper).getComponent(DodoToggleGroup).vm.$emit('update:modelValue', 'signal')
    await wrapper.vm.$nextTick()
    value = await choose(wrapper, signal.text)
    expect(chips()).toHaveLength(1)
    expect(value.getRedflagBlock()).toContain(signal.text)
    wrapper.getComponent(IonCheckbox).vm.$emit('ionChange', { detail: { checked: true } })
    value = await update(wrapper)
    expect(value.getRedflagBlock()).not.toContain('Rücksprache Haus-/Facharzt')
    for (const chip of wrapper.findAllComponents(IonChip).filter(chip => chip.props('color') === 'warning')) {
      expect(chip.isVisible()).toBe(false)
    }
  })

  test('displays invalid IDs with an actionable removal and leaves childless scenarios selectable', async () => {
    const model = new TreatmentRedflags()
    model.noTransportType = 'Verweigerung'
    model.scenarioSelections = [{ scenarioId: 'missing', subscenarioIds: [] }]
    const wrapper = mountInput(model)
    expect(wrapper.get('[role="alert"]').text()).toContain('Unbekanntes Hauptszenario: missing')
    expect(model.getRedflagBlock()).toContain('RedFlags-Auswahl prüfen')
    await wrapper.get('.scenario-chip').trigger('click')
    await update(wrapper)
    const childless = DATA_Scenarios.find(entry => entry.application === 'Verweigerung'
      && !DATA_Subscenarios.some(child => child.parentId === entry.id))!
    const value = await choose(wrapper, childless.name)
    expect(value.scenarioSelections).toHaveLength(1)
    expect(value.getResolvedContent().majorSignals.map(signal => signal.id)).toEqual(childless.majorSignalIds)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.find('.subscenario-chip').exists()).toBe(false)
    expect(wrapper.get('.scenario-chip').text()).not.toContain('alle Unterfälle')
    expect(modal(wrapper).props('isOpen')).toBe(false)
    expect(popover(wrapper).props('isOpen')).toBe(false)
  })

  test('keeps an invalid child selection when extending it fails and allows explicit parent reselection', async () => {
    const model = new TreatmentRedflags()
    model.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioIds: ['missing-child'] }]
    const wrapper = mountInput(model)
    await open(wrapper)
    await entries(wrapper).find(item => entryName(item) === 'Orthostatische Synkope')!.trigger('click')
    expect(modal(wrapper).get('[role="alert"]').text()).toContain('Unbekanntes Unterszenario: missing-child')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(model.scenarioSelections[0].subscenarioIds).toEqual(['missing-child'])
    expect(popover(wrapper).props('isOpen')).toBe(false)
    const value = await choose(wrapper, parent.name)
    expect(value.scenarioSelections[0].subscenarioIds).toEqual([])
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  test('keeps invalid children removable without enabling unrelated child content', async () => {
    const model = new TreatmentRedflags()
    model.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioIds: ['missing-child'] }]
    const wrapper = mountInput(model)
    expect(wrapper.get('.invalid-subscenario-chip').text()).toBe('missing-child')
    expect(childChip(wrapper, orthostatic).attributes('tabindex')).toBe('-1')
    await childChip(wrapper, orthostatic).trigger('click')
    await childChip(wrapper, orthostatic).trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await wrapper.get('.invalid-subscenario-chip').trigger('click')
    const value = await update(wrapper)
    expect(value.scenarioSelections[0]).toEqual({ scenarioId: 'synkope-bvo', subscenarioMode: 'selected', subscenarioIds: [] })
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(activeChildren(wrapper)).toEqual([])
    expect(childChip(wrapper, orthostatic).attributes('tabindex')).toBe('0')
  })

  test('scrolls when a child is replaced without changing the number of selected scenarios', async () => {
    setActivePinia(createPinia())
    const store = useDokuStore()
    store.setNoTransportType('BvO')
    store.doku.redflags.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioIds: ['synkope-bvo-orthostatisch'] }]
    shallowMount(TaskRedflagsCard, { global: { renderStubDefaultSlot: true } })
    vi.mocked(tryScrollingToBottom).mockClear()
    store.doku.redflags.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioIds: ['synkope-bvo-vasovagal'] }]
    await nextTick()
    expect(tryScrollingToBottom).toHaveBeenCalledOnce()
  })

  test('defers scrolling until selection ends and skips unchanged sessions', async () => {
    setActivePinia(createPinia())
    const store = useDokuStore()
    store.setNoTransportType('BvO')
    const wrapper = shallowMount(TaskRedflagsCard, { global: { renderStubDefaultSlot: true } })
    const input = wrapper.getComponent(DodoInputRedflags)
    vi.mocked(tryScrollingToBottom).mockClear()
    input.vm.$emit('selection-open-change', true)
    input.vm.$emit('selection-open-change', false)
    expect(tryScrollingToBottom).not.toHaveBeenCalled()
    input.vm.$emit('selection-open-change', true)
    store.doku.redflags.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioMode: 'all', subscenarioIds: [] }]
    await nextTick()
    store.doku.redflags.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioMode: 'selected', subscenarioIds: [] }]
    await nextTick()
    expect(tryScrollingToBottom).not.toHaveBeenCalled()
    input.vm.$emit('selection-open-change', false)
    expect(tryScrollingToBottom).toHaveBeenCalledOnce()
    input.vm.$emit('selection-open-change', false)
    expect(tryScrollingToBottom).toHaveBeenCalledOnce()
  })

  test('discards deferred scrolling when the explanation flavor changes', async () => {
    setActivePinia(createPinia())
    const store = useDokuStore()
    store.setNoTransportType('BvO')
    const wrapper = shallowMount(TaskRedflagsCard, { global: { renderStubDefaultSlot: true } })
    const input = wrapper.getComponent(DodoInputRedflags)
    vi.mocked(tryScrollingToBottom).mockClear()
    input.vm.$emit('selection-open-change', true)
    store.doku.redflags.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioIds: [] }]
    await nextTick()
    store.setNoTransportType('Verweigerung')
    await nextTick()
    input.vm.$emit('selection-open-change', false)
    expect(tryScrollingToBottom).not.toHaveBeenCalled()
  })
})
