<template>
  <IonPopover
    :is-open="isOpen" :event="anchorEvent" reference="trigger" side="top" alignment="center"
    :keyboard-close="false" :focus-trap="false" :show-backdrop="false"
    :arrow="false" :style="positionStyle"
    :enter-animation="enterAnimation" :leave-animation="leaveAnimation"
    class="dd-template-popover" @will-present="onWillPresent" @did-present="onPresented" @did-dismiss="emit('close')"
  >
    <div ref="menu" class="dd-template-menu" @keydown="onKeydown">
      <header>
        <button v-if="path.length" type="button" aria-label="Zurück zu den Vorlagen"
          @pointerdown.prevent="pointerActivation = true" @mousedown.prevent @click="goBack($event)">
          <IonIcon :icon="chevronBackOutline" aria-hidden="true" />
        </button>
        <strong>{{ currentCategory?.label ?? 'Vorlagen' }}</strong>
      </header>
      <Transition :name="direction === 'forward' ? 'template-forward' : 'template-back'" mode="out-in"
        @after-enter="focusFirstIfNavigating">
        <div :key="currentCategory?.id ?? 'root'" class="dd-template-items" role="menu"
          :aria-label="currentCategory?.label ?? 'Vorlagen'">
          <button v-for="item in items" :key="item.id" type="button" role="menuitem"
            :aria-haspopup="item.kind === 'category' ? 'menu' : undefined"
            @pointerdown.prevent="pointerActivation = true" @mousedown.prevent @click="choose(item, $event)">
            <span>{{ item.label }}</span>
            <IonIcon v-if="item.kind === 'category'" :icon="chevronForwardOutline" aria-hidden="true" />
          </button>
        </div>
      </Transition>
    </div>
  </IonPopover>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { IonIcon, IonPopover, createAnimation } from '@ionic/vue'
import { chevronBackOutline, chevronForwardOutline } from 'ionicons/icons'
import type { TemplateCategory, TemplateNode, TextTemplate } from '@/services/text-assist/templates'

const props = defineProps<{
  isOpen: boolean
  anchorEvent?: Event
  nodes: readonly TemplateNode[]
  keyboardNavigation: boolean
}>()
const emit = defineEmits<{
  (event: 'close'): void
  (event: 'select', template: TextTemplate): void
  (event: 'retain-editor-focus'): void
}>()

const path = ref<TemplateCategory[]>([])
const menu = ref<HTMLElement | null>(null)
const direction = ref<'forward' | 'back'>('forward')
const navigating = ref(false)
let pointerActivation = false
const currentCategory = computed(() => path.value.at(-1))
const items = computed(() => currentCategory.value?.children ?? props.nodes)
const positionStyle = ref<Record<string, string>>({})

// Ionic's default enter animation performs positioning. Our custom animation
// owns it instead, using a bottom anchor so deeper lists grow upwards as well.
const updatePosition = () => {
  if (!props.isOpen || !(props.anchorEvent?.target instanceof HTMLElement)) return
  const anchor = props.anchorEvent.target.getBoundingClientRect()
  const width = Math.min(300, window.innerWidth - 24)
  positionStyle.value = {
    '--width': `${width}px`,
    '--template-left': `${Math.max(12, Math.min(anchor.left + anchor.width / 2 - width / 2, window.innerWidth - width - 12))}px`,
    '--template-bottom': `${window.innerHeight - anchor.top + 8}px`,
    '--max-height': `${Math.max(44, Math.min(360, anchor.top - (window.visualViewport?.offsetTop ?? 0) - 20))}px`,
  }
}
onMounted(() => {
  window.addEventListener('resize', updatePosition)
  window.visualViewport?.addEventListener('resize', updatePosition)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updatePosition)
  window.visualViewport?.removeEventListener('resize', updatePosition)
})

watch(() => props.isOpen, (open) => {
  if (!open) return
  path.value = []
  direction.value = 'forward'
  navigating.value = props.keyboardNavigation
  void nextTick(updatePosition)
})

const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const animate = (base: HTMLElement, opening: boolean) => {
  const content = base.shadowRoot?.querySelector<HTMLElement>('.popover-content') ?? base
  const wrapper = base.shadowRoot?.querySelector<HTMLElement>('.popover-wrapper') ?? base
  const contentAnimation = createAnimation().addElement(content)
    .beforeStyles({ 'transform-origin': 'bottom center' })
    .fromTo('transform', opening ? 'translateY(8px) scale(.92)' : 'translateY(0) scale(1)',
      opening ? 'translateY(0) scale(1)' : 'translateY(8px) scale(.92)')
    .afterClearStyles(['transform', 'transform-origin'])
  return createAnimation().addElement(wrapper).duration(reducedMotion() ? 0 : 160).easing('ease-out')
    .fromTo('opacity', opening ? '0' : '1', opening ? '1' : '0')
    .addAnimation(contentAnimation)
}
const enterAnimation = (base: HTMLElement) => animate(base, true)
const leaveAnimation = (base: HTMLElement) => animate(base, false)
const onWillPresent = () => {
  updatePosition()
  // Ionic briefly blurs the previous element even with keyboardClose=false.
  // Restore it synchronously during presentation for pointer navigation.
  if (!props.keyboardNavigation) emit('retain-editor-focus')
}
const focusFirstIfNavigating = () => {
  if (navigating.value) menu.value?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus()
}
const onPresented = () => { focusFirstIfNavigating() }
const choose = (item: TemplateNode, event: MouseEvent) => {
  navigating.value = !pointerActivation && event.detail === 0
  pointerActivation = false
  if (item.kind === 'template') emit('select', item)
  else {
    direction.value = 'forward'
    path.value = [...path.value, item]
  }
}
const goBack = (event?: MouseEvent) => {
  if (event) navigating.value = !pointerActivation && event.detail === 0
  pointerActivation = false
  direction.value = 'back'
  path.value = path.value.slice(0, -1)
}
const onKeydown = (event: KeyboardEvent) => {
  navigating.value = true
  const buttons = Array.from(menu.value?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
    event.preventDefault()
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
      : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
    buttons[next]?.focus()
  } else if (event.key === 'ArrowLeft' && path.value.length) {
    event.preventDefault()
    goBack()
    void nextTick(focusFirstIfNavigating)
  } else if (event.key === 'ArrowRight' && items.value[index]?.kind === 'category') {
    event.preventDefault()
    buttons[index]?.click()
  } else if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    emit('close')
  }
}
</script>

<style scoped>
.dd-template-popover {
  --width: min(300px, calc(100vw - 24px));
  --max-height: min(360px, 55dvh);
}
.dd-template-popover::part(content) {
  top: auto;
  bottom: var(--template-bottom);
  left: var(--template-left);
}
.dd-template-menu { overflow: hidden; padding: 6px; }
header { display: flex; align-items: center; gap: 4px; min-height: 44px; padding: 0 10px; }
button {
  border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer;
  min-height: 44px; border-radius: 8px;
}
button:focus-visible { outline: 2px solid var(--ion-color-primary); outline-offset: -2px; }
button:hover { background: var(--ion-color-step-100, #eee); }
header button { display: grid; place-items: center; width: 36px; }
.dd-template-items { overflow-y: auto; max-height: calc(var(--max-height) - 56px); }
.dd-template-items button { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 10px 14px; text-align: start; }
.template-forward-enter-active, .template-forward-leave-active,
.template-back-enter-active, .template-back-leave-active { transition: transform 120ms ease, opacity 120ms ease; }
.template-forward-enter-from, .template-back-leave-to { transform: translateX(24px); opacity: 0; }
.template-forward-leave-to, .template-back-enter-from { transform: translateX(-24px); opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .template-forward-enter-active, .template-forward-leave-active,
  .template-back-enter-active, .template-back-leave-active { transition: none; }
}
</style>
