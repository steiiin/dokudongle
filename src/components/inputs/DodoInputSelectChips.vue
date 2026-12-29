<template>
  <IonItem :lines="isCustomMode ? 'none' : lines">
    <button ref="trigger" type="button" class="dd-input-select-chips" aria-haspopup="dialog"
      :class="{ 'dd-ripple-surface ion-activatable': rippleEnabled }"
      :aria-expanded="isDialogOpen" @click="openDialog">
      <span class="dd-input-select-chips__label">
        <span :style="{ color: resolvedLabelColor }">{{ label }}</span>
        <span v-if="description" class="dd-input-select-chips__description">{{ description }}</span>
      </span>
      <span class="dd-input-select-chips__summary" aria-live="polite">
        <slot name="summary" :option-count="optionCount" :selected-option-count="selectedOptionCount">{{ summary }}</slot>
      </span>
      <IonIcon :icon="caretDown" aria-hidden="true" />
      <IonRippleEffect v-if="rippleEnabled" aria-hidden="true" />
    </button>
  </IonItem>

  <IonItem v-if="isCustomMode" :lines="lines">
    <DodoInputText ref="customInput" :model-value="customText"
      :label="'↳ ' + (customLabel ?? 'Andere')" :placeholder="customPlaceholder"
      :label-color="labelColor" :ime-dictionary="imeDictionary" :proofreading="proofreading" :assist-context-id="assistContextId"
      :suggestion-symbols="suggestionSymbols"
      @update:model-value="updateCustomText" @leaved-empty="leaveEmpty" />
  </IonItem>

  <IonModal class="dd-input-select-chips-modal" :is-open="isDialogOpen"
    :backdrop-dismiss="true" :aria-label="label" @didDismiss="onDismiss">
    <div class="dd-input-select-chips__dialog">
      <header class="dd-input-select-chips__heading">
        <h2>{{ label }}</h2>
        <p v-if="description">{{ description }}</p>
      </header>
      <div class="dd-input-select-chips__cloud">
        <div v-for="(row, index) in visibleRows" :key="index" class="dd-input-select-chips__row">
          <button v-for="option in row" :key="`${typeof option.value}:${option.value}`"
            type="button" class="dd-input-select-chips__chip"
            :class="{ 'dd-ripple-surface ion-activatable': rippleEnabled }"
            :aria-pressed="(!isCustomMode || customMode === 'append') && selectedValues.includes(option.value)" @click="toggleValue(option.value)">
            <IonIcon v-if="(!isCustomMode || customMode === 'append') && selectedValues.includes(option.value)" :icon="checkmark" aria-hidden="true" />
            {{ option.label }}
            <IonRippleEffect v-if="rippleEnabled" aria-hidden="true" />
          </button>
        </div>
        <div class="dd-input-select-chips__row" v-if="isCustomMode">
          <button
            type="button" class="dd-input-select-chips__chip"
            :class="{ 'dd-ripple-surface ion-activatable': rippleEnabled }"
            @click="clearSelection">
            Keiner
            <IonRippleEffect v-if="rippleEnabled" aria-hidden="true" />
          </button>
        </div>
        <div class="dd-input-select-chips__row" v-if="allowCustom && !isCustomMode">
          <button
            type="button" class="dd-input-select-chips__chip dd-input-select-chips__custom"
            :class="{ 'dd-ripple-surface ion-activatable': rippleEnabled }"
            aria-label="Eigenen Wert eingeben" @click="enterCustom">
            <IonIcon :icon="pencil" aria-hidden="true" />
            {{ customOptionLabel }}
            <IonRippleEffect v-if="rippleEnabled" aria-hidden="true" />
          </button>
        </div>
      </div>
      <footer class="dd-input-select-chips__actions">
        <IonButton type="button" fill="clear" class="dd-input-select-chips__apply" @click="isDialogOpen = false">
          Übernehmen
        </IonButton>
      </footer>
    </div>
  </IonModal>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { IonRippleEffect } from '@ionic/vue'
import { isMaterialMode } from '@/utils/ripple'
import { caretDown, checkmark, pencil } from 'ionicons/icons'
import DodoInputText from './DodoInputText.vue'
import type { OptionInput, SelectOption, SelectValue } from './DodoInputSelect.vue'
import type { ImeDictionary } from '@/services/text-assist'

const rippleEnabled = isMaterialMode()

const props = withDefaults(defineProps<{
  modelValue: SelectValue[]
  label: string
  labelColor?: string
  description?: string
  options: readonly (OptionInput | readonly OptionInput[])[]
  emptyLabel?: string
  requireSelection?: boolean
  closeOnSelectValues?: readonly SelectValue[]
  allowCustom?: boolean
  customMode?: 'replace' | 'append'
  customOptionLabel?: string
  customLabel?: string
  customPlaceholder?: string
  proofreading?: boolean
  imeDictionary?: ImeDictionary
  assistContextId?: string
  suggestionSymbols?: readonly string[]
  lines?: 'full' | 'inset' | 'none'
}>(), {
  proofreading: undefined,
  emptyLabel: 'Keiner',
  requireSelection: false,
  closeOnSelectValues: () => [],
  customMode: 'replace',
  customOptionLabel: 'Andere',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: SelectValue[]): void
  (e: 'ionDismiss'): void
}>()

const isOptionRow = (option: OptionInput | readonly OptionInput[]): option is readonly OptionInput[] =>
  Array.isArray(option)
const normalizeOption = (option: OptionInput): SelectOption =>
  typeof option === 'object' ? option : { value: option, label: String(option) }
const normalizedRows = computed<SelectOption[][]>(() => {
  const rows: SelectOption[][] = []
  let currentRow: SelectOption[] | undefined
  for (const option of props.options) {
    if (isOptionRow(option)) {
      rows.push(option.map(normalizeOption))
      currentRow = undefined
    } else {
      if (!currentRow) rows.push(currentRow = [])
      currentRow.push(normalizeOption(option))
    }
  }
  return rows
})
const normalizedOptions = computed(() => normalizedRows.value.flat())
const selectedValues = computed(() => [...new Set(props.modelValue.filter(value => value !== ''))])
const optionValues = computed(() => [...new Set(normalizedOptions.value.map(option => option.value).filter(value => value !== ''))])
const optionCount = computed(() => optionValues.value.length)
const selectedOptionCount = computed(() => optionValues.value.filter(value => selectedValues.value.includes(value)).length)
const isKnown = (value: SelectValue) => normalizedOptions.value.some(option => option.value === value)
const visibleRows = computed(() => {
  const seen = new Set<SelectValue>()
  const rows = normalizedRows.value.map(row => row.filter(option => {
    if (option.value === '' || seen.has(option.value)) return false
    seen.add(option.value)
    return true
  })).filter(row => row.length > 0)
  // Von außen übergebene Werte müssen entfernbar bleiben, auch wenn ihre Option nicht mehr vorhanden ist.
  for (const value of selectedValues.value) {
    if (!seen.has(value) && value !== customEntry.value) {
      if (rows.length === 0) rows.push([])
      rows[rows.length - 1].push({ value, label: String(value) })
      seen.add(value)
    }
  }
  return rows
})
const summary = computed(() => {
  const labels = selectedValues.value.map(value =>
    isCustomMode.value && value === customEntry.value
      ? props.customOptionLabel
      : normalizedOptions.value.find(option => option.value === value)?.label ?? String(value))
  if (isCustomMode.value && (customEntry.value === undefined || !selectedValues.value.includes(customEntry.value))) {
    labels.push(props.customOptionLabel)
  }
  return labels.length > 0 ? labels.join(', ') : props.emptyLabel
})

const resolvedLabelColor = computed(() => {
  const color = props.labelColor?.trim()
  if (!color) return undefined
  return /^(#|rgb|hsl|var\()/.test(color) ? color : `var(--ion-color-${color})`
})

const isDialogOpen = ref(false)
const trigger = ref<HTMLButtonElement | null>(null)
const customInput = ref<InstanceType<typeof DodoInputText> | null>(null)
const isCustomMode = ref(false)
const customText = ref('')
// Die Zuordnung getrennt vom Entwurf verfolgen: Wird ein bereits ausgewählter Wert eingegeben,
// dürfen spätere Änderungen eine bestehende gemischte Auswahl nicht entfernen.
const customEntry = ref<SelectValue>()
let pendingModel: SelectValue[] | undefined
let focusCustomAfterDismiss = false

const sameValues = (left: readonly SelectValue[], right: readonly SelectValue[]) =>
  left.length === right.length && left.every((value, index) => value === right[index])

const updateModel = (values: SelectValue[]) => {
  const next = [...new Set(values.filter(value => value !== ''))]
  if (sameValues(next, props.modelValue)) return
  pendingModel = next
  emit('update:modelValue', next)
}

watch([() => props.modelValue.slice(), normalizedOptions, () => props.allowCustom],
  ([values, options, allowCustom], previous) => {
    // Direkt definierte Optionsarrays werden beim Rendern der Elternkomponente neu erstellt. Gleichwertige Optionen
    // dürfen den eigenen Entwurf nicht zurücksetzen, wenn die Elternkomponente unsere Modelländerung übernimmt.
    const previousOptions = previous?.[1]
    const sameOptions = previousOptions && options.length === previousOptions.length
      && options.every((option, index) => option.value === previousOptions[index].value
        && option.label === previousOptions[index].label)
    const preserveDraft = sameOptions && allowCustom === previous?.[2]
      && ((pendingModel && sameValues(values, pendingModel)) || sameValues(values, previous[0] ?? []))
    pendingModel = undefined
    if (preserveDraft) return
    customEntry.value = allowCustom ? values.find(value => value !== '' && !isKnown(value)) : undefined
    isCustomMode.value = customEntry.value !== undefined
    customText.value = customEntry.value === undefined ? '' : String(customEntry.value)
  }, { immediate: true })

const openDialog = () => {
  isDialogOpen.value = true
}

const onDismiss = async () => {
  isDialogOpen.value = false
  await nextTick()
  if (focusCustomAfterDismiss) {
    focusCustomAfterDismiss = false
    customInput.value?.setFocus()
  } else {
    trigger.value?.focus()
  }
  emit('ionDismiss')
}

const resetCustom = () => {
  isCustomMode.value = false
  customText.value = ''
  customEntry.value = undefined
  focusCustomAfterDismiss = false
}

const clearSelection = () => {
  resetCustom()
  updateModel([])
  isDialogOpen.value = false
}

const toggleValue = (value: SelectValue) => {
  if (isCustomMode.value && props.customMode === 'replace') {
    resetCustom()
    updateModel([value])
    if (props.closeOnSelectValues.includes(value)) isDialogOpen.value = false
    return
  }
  const selected = selectedValues.value.includes(value)
  if (selected && props.requireSelection
    && (selectedValues.value.length === 1 || (isKnown(value) && selectedOptionCount.value === 1))) return
  if (selected && value === customEntry.value) resetCustom()
  updateModel(selected ? selectedValues.value.filter(entry => entry !== value) : [...selectedValues.value, value])
  if (!selected && props.closeOnSelectValues.includes(value)) isDialogOpen.value = false
}

const enterCustom = () => {
  resetCustom()
  isCustomMode.value = true
  if (props.customMode === 'replace') updateModel([])
  focusCustomAfterDismiss = true
  isDialogOpen.value = false
}

const updateCustomText = (text: string) => {
  if (!isCustomMode.value) return
  const values = [...selectedValues.value]
  const index = customEntry.value === undefined ? -1 : values.indexOf(customEntry.value)
  if (index !== -1) values.splice(index, 1)
  customText.value = text
  customEntry.value = text !== '' && !values.includes(text) ? text : undefined
  if (customEntry.value !== undefined) values.splice(index === -1 ? values.length : index, 0, customEntry.value)
  updateModel(values)
}

const leaveEmpty = () => {
  if (customText.value.trim() !== '') return
  const values = selectedValues.value.filter(value => value !== customEntry.value)
  resetCustom()
  updateModel(values)
}
</script>

<style scoped>
.dd-input-select-chips {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  min-width: 0;
  min-height: 3rem;
  padding: .5rem 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}

.dd-input-select-chips__label {
  flex: 1 1 40%;
  min-width: 0;
  overflow-wrap: anywhere;
}

.dd-input-select-chips__description {
  display: block;
  color: var(--ion-color-medium);
  font-size: .8em;
}

.dd-input-select-chips__summary {
  flex: 0 1 60%;
  min-width: 0;
  overflow-wrap: anywhere;
  text-align: end;
}

.dd-input-select-chips > ion-icon {
  flex-shrink: 0;
  color: var(--ion-color-medium);
  font-size: 1rem;
  width: 0.8125rem;
}

.dd-input-select-chips-modal {
  --width: 22rem;
  --max-width: calc(100vw - 2rem);
  --height: auto;
  --max-height: calc(100dvh - 2rem);
  --border-radius: 14px;
  --backdrop-opacity: .4;
  --box-shadow: 0 12px 32px rgba(0, 0, 0, .2);
}

.dd-input-select-chips__dialog {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 2rem);
}

.dd-input-select-chips__heading {
  flex-shrink: 0;
  padding: 1rem 1rem 0;
  overflow-wrap: anywhere;
}

.dd-input-select-chips__heading h2 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.dd-input-select-chips__heading p {
  margin: .5rem 0 0;
  color: var(--ion-color-medium);
  font-size: .875rem;
}

.dd-input-select-chips__cloud {
  display: flex;
  flex-direction: column;
  gap: .5rem;
  padding: 1rem;
  min-height: 0;
  overflow-y: auto;
}

.dd-input-select-chips__row {
  display: flex;
  flex-wrap: wrap;
  gap: .5rem;
}

.dd-input-select-chips__chip {
  display: inline-flex;
  align-items: center;
  gap: .35rem;
  max-width: 100%;
  min-height: 2rem;
  padding: .4rem .75rem;
  border: 1px solid var(--ion-color-light);
  border-radius: 1.5rem;
  background: transparent;
  color: var(--ion-text-color, #000);
  font: inherit;
  font-size: .875rem;
  text-align: start;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.dd-input-select-chips__actions {
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;
  margin: 0;
  padding: .25rem .5rem;
  border-top: 1px solid var(--ion-background-color-step-150);
}

.dd-input-select-chips__chip[aria-pressed="true"] {
  background: var(--ion-text-color, #000);
  border-color: var(--ion-text-color, #000);
  color: var(--ion-background-color, #fff);
}

.dd-input-select-chips__chip ion-icon {
  flex-shrink: 0;
}

.dd-input-select-chips:focus-visible,
.dd-input-select-chips__chip:focus-visible {
  outline: 2px solid var(--ion-color-primary);
  outline-offset: -2px;
}
</style>
