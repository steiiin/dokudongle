import { IonButton, IonItem, IonModal, IonPopover, IonSearchbar } from '@ionic/vue'
import { enableAutoUnmount, shallowMount } from '@vue/test-utils'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { nextTick } from 'vue'
import DodoInputRedflags from '@/components/inputs/DodoInputRedflags.vue'
import DodoFilterSelect from '@/components/inputs/DodoFilterSelect.vue'
import DodoToggleGroup from '@/components/inputs/DodoToggleGroup.vue'
import { DATA_Scenarios, DATA_Signals, DATA_Subscenarios } from '@/data/redflags'
import type { RedflagApplication } from '@/types/redflags'
import { TreatmentRedflags } from '@/types/protocol/treatment/treatmentRedflags'

// Exercise alias wiring with fixtures without changing the production catalog.
vi.mock('@/data/redflags', async importOriginal => {
  const data = await importOriginal<typeof import('@/data/redflags')>()
  return {
    ...data,
    DATA_Scenarios: data.DATA_Scenarios.map(entry => entry.id === 'synkope-bvo'
      ? { ...entry, name_alt: 'Ohnmacht' } : entry),
    DATA_Subscenarios: data.DATA_Subscenarios.map(entry => entry.id === 'synkope-bvo-orthostatisch'
      ? { ...entry, name_alt: 'Lagewechselkollaps' } : entry),
  }
})

enableAutoUnmount(afterEach)
const mountInput = (application: RedflagApplication = 'BvO') => {
  const model = new TreatmentRedflags()
  model.noTransportType = application
  return shallowMount(DodoInputRedflags, {
    props: { modelValue: model }, global: { renderStubDefaultSlot: true },
  })
}
type Wrapper = ReturnType<typeof mountInput>
const modal = (wrapper: Wrapper) => wrapper.getComponent(IonModal)
const entries = (wrapper: Wrapper) => modal(wrapper).findAllComponents(IonItem).filter(item => item.find('h3').exists())
const names = (wrapper: Wrapper) => entries(wrapper).map(item => item.get('h3').element.firstChild!.textContent!.trim())
const search = (wrapper: Wrapper, query: string) => modal(wrapper).getComponent(IonSearchbar).setValue(query)
const categoryFilter = (wrapper: Wrapper) => modal(wrapper).getComponent(DodoFilterSelect)
const categoriesFor = (application: RedflagApplication) => [...new Set(DATA_Scenarios
  .filter(entry => entry.application === application).map(entry => entry.category))].sort((a, b) => a.localeCompare(b, 'de'))
const selectCategories = async (wrapper: Wrapper, categories: string[]) => {
  categoryFilter(wrapper).vm.$emit('update:modelValue', categories)
  await nextTick()
}
const switchTab = async (wrapper: Wrapper, tab: 'scenario' | 'signal') => {
  modal(wrapper).getComponent(DodoToggleGroup).vm.$emit('update:modelValue', tab)
  await nextTick()
}
const open = (wrapper: Wrapper) => wrapper.findAllComponents(IonButton)
  .find(button => button.text() === 'RedFlags hinzufügen')!.trigger('click')

describe('RedFlag scenario category filter', () => {
  test.each(['BvO', 'Verweigerung'] as const)('starts with all %s categories above the text search', async application => {
    const wrapper = mountInput(application)
    const categories = categoriesFor(application)
    expect(categoryFilter(wrapper).props('modelValue')).toEqual(categories)
    await open(wrapper)
    expect(categoryFilter(wrapper).props()).toMatchObject({
      label: 'Kategorien', options: categories, modelValue: categories,
    })
    expect(categoryFilter(wrapper).element.nextElementSibling).toBe(modal(wrapper).getComponent(IonSearchbar).element)
  })

  test('combines multiple categories with search and inherits parent categories for children', async () => {
    const wrapper = mountInput()
    await open(wrapper)
    await selectCategories(wrapper, ['neuro'])
    expect(modal(wrapper).findAll('.category-divider').map(divider => divider.text())).toEqual(['neuro'])
    expect(names(wrapper)).toEqual(expect.arrayContaining(['Synkope', 'Orthostatische Synkope', 'Vasovagale Synkope']))
    expect(names(wrapper)).not.toContain('Neurodermitisschub')
    await selectCategories(wrapper, ['neuro', 'haut'])
    expect(modal(wrapper).findAll('.category-divider').map(divider => divider.text())).toEqual(['haut', 'neuro'])
    await search(wrapper, 'neuro')
    expect(names(wrapper)[0]).toBe('Neurodermitisschub')
    expect(names(wrapper)).toContain('Synkope')
    await selectCategories(wrapper, ['neuro'])
    expect(names(wrapper)).not.toContain('Neurodermitisschub')
    expect(names(wrapper)).toContain('Synkope')
    expect(modal(wrapper).getComponent(IonSearchbar).props('modelValue')).toBe('neuro')
    await search(wrapper, 'synkpoe')
    expect(names(wrapper)[0]).toBe('Synkope')
    expect(names(wrapper)).toContain('Orthostatische Synkope')
    await selectCategories(wrapper, ['haut'])
    expect(names(wrapper)).toEqual([])
    expect(modal(wrapper).text()).toContain('Keine Ergebnisse gefunden')
    await search(wrapper, '')
    expect(names(wrapper)).toContain('Neurodermitisschub')
    expect(names(wrapper)).not.toContain('Synkope')
  })

  test('keeps category options and existing selections when narrowing results', async () => {
    const wrapper = mountInput()
    const model = wrapper.props('modelValue')
    model.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioMode: 'selected', subscenarioIds: ['synkope-bvo-orthostatisch'] }]
    await wrapper.setProps({ modelValue: Object.assign(new TreatmentRedflags(), model) })
    await open(wrapper)
    await search(wrapper, 'Synkope')
    expect(names(wrapper)).not.toContain('Orthostatische Synkope')
    expect(names(wrapper)).toContain('Vasovagale Synkope')
    await selectCategories(wrapper, ['haut'])
    expect(names(wrapper)).toEqual([])
    expect(categoryFilter(wrapper).props('options')).toEqual(categoriesFor('BvO'))
    expect(wrapper.get('.scenario-chip').text()).toContain('Synkope')
    expect(wrapper.props('modelValue').scenarioSelections).toEqual(model.scenarioSelections)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('hides and bypasses categories on the Redflags tab while preserving the choice', async () => {
    const wrapper = mountInput()
    await open(wrapper)
    await selectCategories(wrapper, ['haut'])
    await switchTab(wrapper, 'signal')
    expect(modal(wrapper).findComponent(DodoFilterSelect).exists()).toBe(false)
    expect(names(wrapper)).toHaveLength(DATA_Signals.length)
    await search(wrapper, 'bauchschmerzne')
    expect(names(wrapper)).toContain(DATA_Signals.find(entry => entry.id === 'abdomen__zunehmende_schmerzen')!.text)
    await switchTab(wrapper, 'scenario')
    expect(categoryFilter(wrapper).props('modelValue')).toEqual(['haut'])
    expect(names(wrapper)).toEqual([])
    expect(modal(wrapper).getComponent(IonSearchbar).props('modelValue')).toBe('bauchschmerzne')
  })

  test.each(['scenario', 'signal'] as const)('resets all categories on reopening from the %s tab', async tab => {
    const wrapper = mountInput()
    await open(wrapper)
    await selectCategories(wrapper, ['neuro'])
    await open(wrapper)
    expect(categoryFilter(wrapper).props('modelValue')).toEqual(['neuro'])
    await switchTab(wrapper, tab)
    await search(wrapper, 'Synkope')
    await modal(wrapper).get('[aria-label="Abbrechen"]').trigger('click')
    modal(wrapper).vm.$emit('didDismiss')
    await nextTick()
    await open(wrapper)
    expect(modal(wrapper).getComponent(IonSearchbar).props('modelValue')).toBe('')
    await switchTab(wrapper, 'scenario')
    expect(categoryFilter(wrapper).props('modelValue')).toEqual(categoriesFor('BvO'))
  })

  test('uses the new flavor categories after the flavor closes the modal', async () => {
    const wrapper = mountInput()
    await open(wrapper)
    await selectCategories(wrapper, ['haut'])
    const model = new TreatmentRedflags()
    model.noTransportType = 'Verweigerung'
    await wrapper.setProps({ modelValue: model })
    expect(modal(wrapper).props('isOpen')).toBe(false)
    modal(wrapper).vm.$emit('didDismiss')
    await nextTick()
    await open(wrapper)
    expect(categoryFilter(wrapper).props('options')).toEqual(categoriesFor('Verweigerung'))
    expect(categoryFilter(wrapper).props('modelValue')).toEqual(categoriesFor('Verweigerung'))
    expect(names(wrapper)).toContain('Ungeklärte Synkope')
    expect(names(wrapper)).not.toContain('Orthostatische Synkope')
  })
})

describe('RedFlag search results', () => {
  test.each([
    ['Gastritis', 'Gastritis'], ['Intercostalneuralgie', 'Interkostalneuralgie'],
    ['Viraler Infekt', 'Fieberhafter Infekt'], ['Bus', 'Verkehrsunfall ohne aktuelle Beschwerden'],
  ])('finds the BvO scenario for %s before unrelated matches', async (query, expected) => {
    const wrapper = mountInput()
    await open(wrapper)
    await search(wrapper, query)
    expect(names(wrapper)[0]).toBe(expected)
    const refusal = new TreatmentRedflags()
    refusal.noTransportType = 'Verweigerung'
    await wrapper.setProps({ modelValue: refusal })
    await search(wrapper, query)
    expect(names(wrapper)).not.toContain(expected)
  })

  test('selects a dizziness child directly with its inherited category and without siblings', async () => {
    const wrapper = mountInput()
    await open(wrapper)
    await selectCategories(wrapper, ['neuro'])
    await search(wrapper, 'Drehschwindel')
    expect(names(wrapper)[0]).toBe('Drehschwindel')
    expect(entries(wrapper)[0].get('.search-result-category').text()).toBe('neuro')
    await entries(wrapper)[0].trigger('click')
    const model = wrapper.emitted('update:modelValue')!.at(-1)![0] as TreatmentRedflags
    expect(model.scenarioSelections).toEqual([{
      scenarioId: 'schwindel-bvo', subscenarioMode: 'selected', subscenarioIds: ['schwindel-bvo-drehschwindel'],
    }])
    expect(model.getRedflagBlock()).toContain('Benigner paroxysmaler Lagerungsschwindel')
    expect(model.getRedflagBlock()).not.toContain('Medikamentenbedingter Schwindel')
  })

  test.each(['synkope', 'synkpoe'])('ranks Synkope first for %s and excludes reflux', async query => {
    const wrapper = mountInput()
    await search(wrapper, query)
    expect(names(wrapper)[0]).toBe('Synkope')
    expect(names(wrapper)).toEqual(expect.arrayContaining(['Orthostatische Synkope', 'Vasovagale Synkope']))
    expect(names(wrapper)).not.toContain('Refluxbeschwerden')
    expect(modal(wrapper).find('.category-divider').exists()).toBe(false)
    expect(entries(wrapper)[0].get('.search-result-category').text()).toBe('neuro')
    expect(entries(wrapper)[0].findAll('p').map(paragraph => paragraph.text())).toEqual(['neuro'])
  })

  test('searches own and inherited alternative names while displaying canonical names', async () => {
    const wrapper = mountInput()
    await search(wrapper, 'ohnmacht')
    expect(names(wrapper)[0]).toBe('Synkope')
    expect(names(wrapper)).toContain('Orthostatische Synkope')
    await search(wrapper, 'lagewechselkollaps')
    expect(names(wrapper)).toEqual(['Orthostatische Synkope'])
    await search(wrapper, 'Synkope')
    expect(names(wrapper)).toContain('Orthostatische Synkope')
    await search(wrapper, 'Unterfall von')
    expect(names(wrapper)).toEqual([])
  })

  test('keeps categories searchable below title matches and excludes former description-only matches', async () => {
    const wrapper = mountInput()
    await search(wrapper, 'neuro')
    expect(names(wrapper)).toContain('Synkope')
    expect(names(wrapper)[0]).toBe('Neurodermitisschub')
    await search(wrapper, 'plausibler')
    expect(names(wrapper)).toEqual([])
  })

  test('restores alphabetical browsing for empty and whitespace-only queries', async () => {
    const wrapper = mountInput()
    const expected = [...DATA_Scenarios.filter(entry => entry.application === 'BvO').map(entry => ({ name: entry.name, category: entry.category })),
      ...DATA_Subscenarios.flatMap(entry => {
        const parent = DATA_Scenarios.find(parent => parent.id === entry.parentId)!
        return parent.application === 'BvO' ? [{ name: entry.name, category: parent.category }] : []
      })].sort((a, b) => a.category.localeCompare(b.category, 'de') || a.name.localeCompare(b.name, 'de')).map(entry => entry.name)
    expect(names(wrapper)).toEqual(expected)
    await search(wrapper, 'synkope')
    await search(wrapper, '   ')
    expect(names(wrapper)).toEqual(expected)
    expect(modal(wrapper).find('.category-divider').exists()).toBe(true)
    await search(wrapper, 'zzzzzzzz')
    expect(modal(wrapper).text()).toContain('Keine Ergebnisse gefunden')
  })

  test('selects ranked results and retains application and selection exclusions', async () => {
    const wrapper = mountInput()
    await wrapper.findAllComponents(IonButton).find(button => button.text() === 'RedFlags hinzufügen')!.trigger('click')
    await search(wrapper, 'synkope')
    await entries(wrapper)[0].trigger('click')
    const model = wrapper.emitted('update:modelValue')!.at(-1)![0] as TreatmentRedflags
    expect(model.scenarioSelections).toEqual([{ scenarioId: 'synkope-bvo', subscenarioMode: 'all', subscenarioIds: [] }])
    expect(modal(wrapper).props('isOpen')).toBe(true)
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(true)
    await wrapper.setProps({ modelValue: model })
    expect(names(wrapper)).not.toContain('Synkope')
    model.scenarioSelections = [{ scenarioId: 'synkope-bvo', subscenarioMode: 'selected', subscenarioIds: ['synkope-bvo-orthostatisch'] }]
    await wrapper.setProps({ modelValue: Object.assign(new TreatmentRedflags(), model) })
    expect(names(wrapper)).not.toContain('Orthostatische Synkope')
    const refusal = new TreatmentRedflags()
    refusal.noTransportType = 'Verweigerung'
    await wrapper.setProps({ modelValue: refusal })
    expect(names(wrapper)[0]).toBe('Ungeklärte Synkope')
    expect(names(wrapper)).not.toContain('Orthostatische Synkope')
  })

  test('uses typo-tolerant signal search and excludes selected signals', async () => {
    const wrapper = mountInput()
    await wrapper.findAllComponents(IonButton).find(button => button.text() === 'RedFlags hinzufügen')!.trigger('click')
    modal(wrapper).getComponent(DodoToggleGroup).vm.$emit('update:modelValue', 'signal')
    await search(wrapper, 'bauchschmerzne')
    const signal = DATA_Signals.find(entry => entry.id === 'abdomen__zunehmende_schmerzen')!
    expect(names(wrapper)).toContain(signal.text)
    expect(modal(wrapper).find('.search-result-category').exists()).toBe(false)
    await entries(wrapper)[0].trigger('click')
    const model = wrapper.emitted('update:modelValue')!.at(-1)![0] as TreatmentRedflags
    expect(model.choosenSignals).toEqual([signal])
    expect(modal(wrapper).props('isOpen')).toBe(false)
    expect(wrapper.getComponent(IonPopover).props('isOpen')).toBe(false)
    await wrapper.setProps({ modelValue: model })
    expect(names(wrapper)).not.toContain(signal.text)
  })
})
