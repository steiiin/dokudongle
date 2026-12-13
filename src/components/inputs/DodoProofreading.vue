<template>
  <div ref="layer" class="dd-proofreading" @keydown.esc.stop="close()">
    <span v-for="(mark, index) in marks" :key="index" class="dd-proofreading-mark" aria-hidden="true"
      :style="{ left: `${mark.left}px`, top: `${mark.top}px`, width: `${mark.width}px` }" />
    <div v-if="active" class="dd-proofreading-tools">
      <span v-if="status === 'loading'" role="status">Textprüfung lädt …</span>
      <button v-else-if="status === 'error'" type="button" tabindex="-1" @pointerdown.prevent @click="$emit('retry')">Textprüfung erneut laden</button>
      <button v-else-if="issues.length" type="button" tabindex="-1" @pointerdown.prevent @click="open(issues[0])"
        :aria-expanded="!!selected" aria-label="Textkorrekturen anzeigen (Alt+P)">{{ issues.length }} Hinweise</button>
    </div>
    <Teleport to="body">
    <div v-if="selected" :id="popoverId" ref="popover" class="dd-proofreading-popover" role="dialog" aria-label="Textkorrektur"
      :style="popoverStyle" @pointerdown.prevent @mousedown.prevent>
      <IonToolbar class="dd-proofreading-toolbar dd-proofreading-description">
        <p>{{ selected.message }}</p>
      </IonToolbar>
      <div ref="content" class="dd-proofreading-content">
        <div v-if="selected.replacements.length" class="dd-proofreading-chips" role="group" aria-label="Korrekturvorschläge">
          <DodoToggleChip v-for="(replacement, index) in selected.replacements" :key="replacement"
            :model-value="index > 0" :color="index === 0 ? 'primary' : 'light'" :aria-pressed="undefined"
            tabindex="-1" data-proofreading-action @update:model-value="choose(replacement)">
            <span>{{ replacement }}</span>
          </DodoToggleChip>
        </div>
      </div>
      <IonToolbar class="dd-proofreading-toolbar dd-proofreading-footer">
        <IonButtons class="dd-proofreading-actions">
          <IonButton v-if="selected.kind === 'spelling'" fill="clear" tabindex="-1" data-proofreading-action
            @click="$emit('add-word', selected); close()">
            <span slot="start" class="dd-dictionary-add-icon" aria-hidden="true">
              <IonIcon :icon="bookOutline" />
              <IonIcon :icon="add" class="dd-dictionary-add-plus" />
            </span>
            Zum Wörterbuch
          </IonButton>
          <IonButton fill="clear" tabindex="-1" data-proofreading-action @click="$emit('ignore', selected); close()">
            <IonIcon slot="start" :icon="eyeOffOutline" aria-hidden="true" />
            Ignorieren
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef, watch, useId } from 'vue'
import { IonButton, IonButtons, IonIcon, IonToolbar } from '@ionic/vue'
import { add, bookOutline, eyeOffOutline } from 'ionicons/icons'
import type { ProofreadingIssue } from '@/services/proofreading/types'
import DodoToggleChip from './DodoToggleChip.vue'
const props = defineProps<{
  input: HTMLInputElement | HTMLTextAreaElement | null; issues: ProofreadingIssue[]
  active: boolean; status: string
}>()
const emit = defineEmits<{
  (e: 'replace', issue: ProofreadingIssue, replacement: string): void
  (e: 'ignore', issue: ProofreadingIssue): void
  (e: 'add-word', issue: ProofreadingIssue): void
  (e: 'retry'): void
}>()
const popoverId = `proofreading-${useId()}`
let keyboardIndex = -1
const layer = ref<HTMLDivElement | null>(null)
const popover = ref<HTMLDivElement | null>(null)
const content = ref<HTMLDivElement | null>(null)
const selected = shallowRef<ProofreadingIssue | null>(null)
const marks = shallowRef<{ left: number; top: number; width: number; height: number; issue: ProofreadingIssue }[]>([])
const popoverStyle = ref<Record<string, string>>({})
let frame = 0
let selection: { start: number; end: number } | undefined
const close = (restoreSelection = true) => {
  selected.value = null
  keyboardIndex = -1
  props.input?.removeAttribute('aria-activedescendant')
  props.input?.removeAttribute('aria-controls')
  if (restoreSelection && selection && props.input && props.active) {
    props.input.focus({ preventScroll: true })
    props.input.setSelectionRange(selection.start, selection.end)
  }
  selection = undefined
}
const open = (issue: ProofreadingIssue) => {
  const input = props.input
  if (!input || !props.issues.includes(issue)) return
  selection = { start: input.selectionStart ?? 0, end: input.selectionEnd ?? 0 }
  selected.value = issue
  keyboardIndex = -1
  popover.value?.querySelectorAll('.keyboard-active').forEach(element => element.classList.remove('keyboard-active'))
  input.removeAttribute('aria-activedescendant')
  input.setAttribute('aria-controls', popoverId)
  positionPopover()
}
const positionPopover = () => {
  const origin = layer.value?.getBoundingClientRect(), input = props.input
  if (!origin || !input || !selected.value) return
  const mark = marks.value.find(mark => mark.issue === selected.value)
  const viewport = window.visualViewport
  const bottom = (viewport?.height ?? window.innerHeight) + (viewport?.offsetTop ?? 0)
  const viewportTop = viewport?.offsetTop ?? 0
  const top = mark ? origin.top + mark.top + 6 : input.getBoundingClientRect().bottom
  const spaceBelow = bottom - top - 8
  const width = Math.min(380, (viewport?.width ?? window.innerWidth) - 16)
  const left = Math.max(8, Math.min(origin.left, (viewport?.width ?? window.innerWidth) - width - 8))
  popoverStyle.value = { left: `${left}px`, width: `${width}px`, top: `${spaceBelow > 140 ? top : Math.max(viewportTop + 8, top - 260)}px`, maxHeight: `${Math.max(100, Math.min(250, spaceBelow > 140 ? spaceBelow : top - viewportTop - 16))}px` }
}
const choose = (replacement: string) => {
  const issue = selected.value
  // Apply uses the live selection; restoring the old one would undo cursor mapping.
  close(false)
  if (issue) emit('replace', issue, replacement)
}
const measure = () => {
  frame = 0
  const input = props.input, host = layer.value
  if (!input || !host || !props.active || !props.issues.length || !input.clientWidth) { marks.value = []; return }
  const style = getComputedStyle(input)
  const box = input.getBoundingClientRect(), origin = host.getBoundingClientRect()
  const mirror = document.createElement('div')
  mirror.setAttribute('aria-hidden', 'true')
  const properties = ['font-family', 'font-size', 'font-weight', 'font-style', 'font-variant', 'font-kerning', 'line-height', 'letter-spacing', 'word-spacing', 'text-transform', 'text-indent', 'text-align', 'tab-size', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'direction']
  for (const property of properties) mirror.style.setProperty(property, style.getPropertyValue(property))
  Object.assign(mirror.style, { position: 'fixed', visibility: 'hidden', pointerEvents: 'none', left: `${box.left + input.clientLeft}px`, top: `${box.top + input.clientTop}px`, width: `${input.clientWidth}px`, boxSizing: 'border-box', whiteSpace: input instanceof HTMLTextAreaElement ? 'pre-wrap' : 'pre', overflowWrap: 'break-word' })
  if (input instanceof HTMLInputElement) mirror.style.lineHeight = `${input.clientHeight - parseFloat(style.paddingTop || '0') - parseFloat(style.paddingBottom || '0')}px`
  const node = document.createTextNode(input.value + '\u200b')
  mirror.append(node)
  document.body.append(mirror)
  const measured: typeof marks.value = []
  try {
    for (const issue of props.issues) {
      if (input.value.slice(issue.start, issue.end) !== issue.original) continue
      const range = document.createRange()
      range.setStart(node, issue.start); range.setEnd(node, issue.end)
      for (const rect of Array.from(range.getClientRects())) {
        const left = Math.max(box.left, rect.left - input.scrollLeft)
        const right = Math.min(box.left + input.clientWidth, rect.right - input.scrollLeft)
        const top = rect.bottom - input.scrollTop - 1
        if (right <= left || top < box.top || top > box.top + input.clientHeight) continue
        measured.push({ left: left - origin.left, top: top - origin.top, width: right - left, height: rect.height, issue })
      }
    }
  } finally { mirror.remove() }
  marks.value = measured
  positionPopover()
}
const schedule = () => { if (!frame) frame = requestAnimationFrame(measure) }
const click = (rawEvent: Event) => {
  const event = rawEvent as MouseEvent
  const origin = layer.value?.getBoundingClientRect()
  if (!origin) return
  const match = marks.value.find(mark => event.clientX >= origin.left + mark.left - 3 && event.clientX <= origin.left + mark.left + mark.width + 3
    && event.clientY <= origin.top + mark.top + 5 && event.clientY >= origin.top + mark.top - mark.height)
  if (match) open(match.issue)
  else close(false)
}
const actions = () => Array.from(popover.value?.querySelectorAll<HTMLElement>('[data-proofreading-action]') ?? [])
const revealAction = (action: HTMLElement) => {
  const scroller = content.value
  if (!scroller?.contains(action)) return
  const bounds = action.getBoundingClientRect(), viewport = scroller.getBoundingClientRect()
  if (bounds.top < viewport.top) scroller.scrollTop += bounds.top - viewport.top
  else if (bounds.bottom > viewport.bottom) scroller.scrollTop += bounds.bottom - viewport.bottom
}
const keydown = (rawEvent: Event) => {
  const event = rawEvent as KeyboardEvent
  if (event.altKey && event.key.toLowerCase() === 'p' && props.issues.length) {
    event.preventDefault()
    open(props.issues.find(issue => issue.start <= (props.input?.selectionStart ?? 0) && issue.end >= (props.input?.selectionStart ?? 0)) ?? props.issues[0])
    return
  }
  if (selected.value && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
    event.preventDefault()
    const items = actions()
    if (!items.length) return
    keyboardIndex = keyboardIndex < 0 ? (event.key === 'ArrowDown' ? 0 : items.length - 1)
      : (keyboardIndex + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
    items.forEach((item, index) => {
      item.id = `${popoverId}-${index}`
      item.classList.toggle('keyboard-active', index === keyboardIndex)
    })
    props.input?.setAttribute('aria-activedescendant', `${popoverId}-${keyboardIndex}`)
    revealAction(items[keyboardIndex])
  }
  if (selected.value && event.key === 'Enter' && keyboardIndex >= 0) {
    event.preventDefault()
    actions()[keyboardIndex]?.click()
  }
  if (event.key === 'Tab' && selected.value) close()
  if (event.key === 'Escape' && selected.value) { event.preventDefault(); close() }
}
watch(() => [props.issues, props.active], () => {
  if (selected.value && (!props.active || !props.issues.includes(selected.value))) close(false)
  schedule()
}, { flush: 'post' })
watch(() => props.input, (input, _, onCleanup) => {
  if (!input) return
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : undefined
  observer?.observe(input)
  input.addEventListener('scroll', schedule); input.addEventListener('input', schedule)
  input.addEventListener('click', click); input.addEventListener('keydown', keydown)
  window.addEventListener('resize', schedule); window.addEventListener('scroll', schedule, true)
  window.visualViewport?.addEventListener('resize', schedule)
  onCleanup(() => {
    input.removeAttribute('aria-activedescendant'); input.removeAttribute('aria-controls')
    observer?.disconnect(); input.removeEventListener('scroll', schedule); input.removeEventListener('input', schedule)
    input.removeEventListener('click', click); input.removeEventListener('keydown', keydown)
    window.removeEventListener('resize', schedule); window.removeEventListener('scroll', schedule, true)
    window.visualViewport?.removeEventListener('resize', schedule)
  })
  schedule()
}, { immediate: true })
onBeforeUnmount(() => { if (frame) cancelAnimationFrame(frame) })
</script>

<style scoped>
.dd-proofreading { position: absolute; inset: 0; pointer-events: none; z-index: 3; }
.dd-proofreading-mark { position: absolute; border-bottom: 2px dotted var(--ion-color-danger, #c92929); }
.dd-proofreading-tools { position: absolute; right: 0; bottom: 0; font-size: 0.7rem; background: var(--ion-background-color, white); border-radius: 4px; }
.dd-proofreading button { pointer-events: auto; font: inherit; padding: 5px 8px; border-radius: 4px; background: var(--ion-color-light, #eee); color: var(--ion-text-color, #222); }
.dd-proofreading-popover { --proofreading-toolbar-background: var(--ion-toolbar-background, var(--ion-color-light, #f4f5f8)); position: fixed; z-index: 30000; display: flex; flex-direction: column; pointer-events: auto; overflow: hidden; box-sizing: border-box; border-radius: 8px; box-shadow: 0 3px 14px #0005; background: var(--ion-background-color, white); color: var(--ion-text-color, #222); font-size: 0.9rem; max-width: 380px; }
.dd-proofreading-content { min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.dd-proofreading-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px; }
.dd-proofreading-chips ion-chip { max-width: 100%; height: auto; min-height: 32px; margin: 0; padding: 6px 10px; font: inherit; }
.dd-proofreading-chips span { min-width: 0; white-space: normal; overflow-wrap: anywhere; }
.dd-proofreading-toolbar { flex-shrink: 0; --min-height: 48px; --padding-start: 4px; --padding-end: 4px; --background: var(--proofreading-toolbar-background); }
.dd-proofreading-description { --min-height: 32px; border-bottom: 1px solid var(--ion-color-step-150, #ddd); }
.dd-proofreading-description p { margin: 0; padding: 6px 8px; font-size: 0.8rem; line-height: 1.35; overflow-wrap: anywhere; }
.dd-proofreading-footer { border-top: 1px solid var(--ion-color-step-150, #ddd); }
.dd-proofreading-actions { display: flex; flex-wrap: wrap; justify-content: space-between; margin: 0; }
.dd-proofreading-actions ion-button { flex: 0 1 auto; height: auto; min-height: 40px; max-width: 100%; --padding-start: 8px; --padding-end: 8px; font-size: 0.8rem; letter-spacing: normal; text-transform: none; white-space: normal; }
.dd-proofreading-actions ion-button::part(native) { white-space: normal; }
.dd-dictionary-add-icon { position: relative; display: inline-flex; flex-shrink: 0; font-size: 20px; margin-inline-end: 10px; }
.dd-dictionary-add-plus { position: absolute; right: -5px; bottom: -4px; border-radius: 50%; background: var(--proofreading-toolbar-background); font-size: 13px; }
.dd-proofreading-popover .keyboard-active { outline: 2px solid var(--ion-color-primary); outline-offset: -2px; }
</style>
