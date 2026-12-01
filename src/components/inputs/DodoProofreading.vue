<template>
  <div ref="layer" class="dd-proofreading" @keydown.esc.stop="close">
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
      <p>{{ selected.message }}</p>
      <button v-for="replacement in selected.replacements.slice(0, 8)" :key="replacement" type="button" tabindex="-1"
        @click="choose(replacement)">{{ replacement }}</button>
      <button type="button" tabindex="-1" @click="$emit('ignore', selected); close()">Ignorieren</button>
      <button v-if="selected.kind === 'spelling'" type="button" tabindex="-1" @click="$emit('add-word', selected); close()">Zum Wörterbuch</button>
      <button type="button" tabindex="-1" @click="close">Schließen</button>
    </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef, watch, useId } from 'vue'
import type { ProofreadingIssue } from '@/services/proofreading/types'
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
const selected = shallowRef<ProofreadingIssue | null>(null)
const marks = shallowRef<{ left: number; top: number; width: number; height: number; issue: ProofreadingIssue }[]>([])
const popoverStyle = ref<Record<string, string>>({})
let frame = 0
let selection: { start: number; end: number } | undefined
const close = () => {
  selected.value = null
  props.input?.removeAttribute('aria-activedescendant')
  props.input?.removeAttribute('aria-controls')
  if (selection && props.input && props.active) {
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
  selected.value = null
  selection = undefined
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
  const properties = ['font-family', 'font-size', 'font-weight', 'font-style', 'font-variant', 'line-height', 'letter-spacing', 'word-spacing', 'text-transform', 'text-indent', 'text-align', 'tab-size', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'direction']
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
  else selected.value = null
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
    const buttons = Array.from(popover.value?.querySelectorAll('button') ?? [])
    keyboardIndex = (keyboardIndex + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
    buttons.forEach((button, index) => {
      button.id = `${popoverId}-${index}`
      button.classList.toggle('keyboard-active', index === keyboardIndex)
    })
    props.input?.setAttribute('aria-activedescendant', `${popoverId}-${keyboardIndex}`)
  }
  if (selected.value && event.key === 'Enter' && keyboardIndex >= 0) {
    event.preventDefault()
    popover.value?.querySelectorAll('button')[keyboardIndex]?.click()
  }
  if (event.key === 'Tab' && selected.value) close()
  if (event.key === 'Escape' && selected.value) { event.preventDefault(); close() }
}
watch(() => [props.issues, props.active], () => {
  if (selected.value && (!props.active || !props.issues.includes(selected.value))) { selected.value = null; selection = undefined }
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
.dd-proofreading button, .dd-proofreading-popover button { pointer-events: auto; font: inherit; padding: 5px 8px; border-radius: 4px; background: var(--ion-color-light, #eee); color: var(--ion-text-color, #222); }
.dd-proofreading-popover { position: fixed; z-index: 30000; pointer-events: auto; overflow: auto; padding: 8px; border-radius: 8px; box-shadow: 0 3px 14px #0005; background: var(--ion-background-color, white); color: var(--ion-text-color, #222); font-size: 0.9rem; min-width: 190px; max-width: 380px; }
.dd-proofreading-popover button.keyboard-active { outline: 2px solid var(--ion-color-primary); }
.dd-proofreading-popover p { margin: 0 0 8px; }
.dd-proofreading-popover button { display: block; width: 100%; text-align: left; margin-top: 3px; }
</style>
