<template>
  <IonReorderGroup :disabled="disabled || nodes.length < 2" :data-template-parent="parentId ?? ''"
    @mousedown.capture="prepareDrag" @touchstart.capture="prepareDrag"
    @ionReorderStart.stop="emit('dragging', true)" @ionReorderEnd.stop="finishDrag">
    <div v-for="node in nodes" :key="node.id" :data-template-row="node.id">
      <!-- Keep the native item button enabled during drag: disabling it swallows mouseup from the grip. -->
      <IonItem button :detail="false" :disabled="disabled" :class="{ 'category-header': node.kind === 'category' }"
        :style="{ '--padding-start': `${16 + Math.min(depth, 4) * 16 + (node.kind === 'template' ? 52 : 0)}px` }" @click="!dragging && emit('edit', node.id)">
        <button v-if="node.kind === 'category'" data-template-toggle slot="start" type="button" class="category-toggle" :disabled="disabled || dragging"
          :aria-label="`${node.label} ${expanded.has(node.id) ? 'zuklappen' : 'aufklappen'}`"
          :aria-expanded="expanded.has(node.id)" :aria-controls="`template-children-${node.id}`"
          @click.stop="emit('toggle', node.id)">
          <IonIcon :icon="expanded.has(node.id) ? chevronDownOutline : chevronForwardOutline" aria-hidden="true" color="medium" />
        </button>
        <IonLabel class="ion-text-wrap">{{ node.label }}</IonLabel>
        <template v-if="node.kind === 'category'">
          <button slot="end" type="button" class="category-add" data-template-add="category"
            aria-label="Unterkategorie hinzufügen" title="Unterkategorie hinzufügen" :disabled="disabled || dragging"
            @click.stop="emit('add', 'category', node.id)">
            <DodoTemplateAddIcon kind="category" />
          </button>
          <button slot="end" type="button" class="category-add" data-template-add="template"
            aria-label="Vorlage hinzufügen" title="Vorlage hinzufügen" :disabled="disabled || dragging"
            @click.stop="emit('add', 'template', node.id)">
            <DodoTemplateAddIcon kind="template" />
          </button>
        </template>
        <IonReorder v-if="nodes.length > 1" slot="end" :aria-label="`${node.label} verschieben`" />
      </IonItem>
      <div v-if="node.kind === 'category'" :id="`template-children-${node.id}`" :hidden="!expanded.has(node.id)" data-template-children>
        <DodoTemplateTree v-if="expanded.has(node.id)" :nodes="node.children" :parent-id="node.id" :depth="depth + 1"
          :expanded="expanded" :disabled="disabled" :dragging="dragging"
          @edit="emit('edit', $event)" @toggle="emit('toggle', $event)" @collapse="emit('collapse', $event)"
          @add="(kind, parent) => emit('add', kind, parent)" @reorder="(from, to) => emit('reorder', from, to)"
          @dragging="emit('dragging', $event)" />
      </div>
    </div>
  </IonReorderGroup>
</template>

<script setup lang="ts">
import { chevronDownOutline, chevronForwardOutline } from 'ionicons/icons'
import type { ItemReorderEventDetail } from '@ionic/core'
import type { TemplateNode } from '@/services/text-assist/templates'
import DodoTemplateAddIcon from './DodoTemplateAddIcon.vue'

const props = withDefaults(defineProps<{
  nodes: readonly TemplateNode[]; parentId?: string | null; depth?: number
  expanded: ReadonlySet<string>; disabled: boolean; dragging: boolean
}>(), { parentId: null, depth: 0 })
const emit = defineEmits<{
  edit: [id: string]; toggle: [id: string]; collapse: [id: string]
  add: [kind: TemplateNode['kind'], parentId: string]
  reorder: [fromId: string, toId: string]; dragging: [active: boolean]
}>()

function prepareDrag(event: Event) {
  if (props.disabled) return
  const handle = (event.target as HTMLElement).closest('ion-reorder')
  // Capture handlers on ancestor groups also receive nested handle events.
  if (!handle || handle.closest('ion-reorder-group') !== event.currentTarget) return
  const row = handle.closest<HTMLElement>('[data-template-row]')!
  const id = row.dataset.templateRow!
  if (!props.expanded.has(id)) return
  // Ionic measures synchronously on mousedown/touchstart, before Vue's next render.
  // Hide the content now; the state update keeps subsequent renders consistent.
  const content = row.querySelector<HTMLElement>(':scope > [data-template-children]')
  if (content) content.hidden = true
  emit('collapse', id)
}

function finishDrag(event: CustomEvent<ItemReorderEventDetail>) {
  const { from, to, complete } = event.detail
  const source = props.nodes[from]
  const target = props.nodes[to]
  complete(false)
  emit('dragging', false)
  if (source && target && source.id !== target.id) emit('reorder', source.id, target.id)
}
</script>

<style scoped>
.category-header { --background: var(--ion-color-light); font-weight: 600; }
[hidden] { display: none !important; }
.category-toggle, .category-add { display: grid; place-items: center; flex: 0 0 44px; width: 44px; height: 44px; margin-inline: 0 8px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--ion-color-primary); cursor: pointer; }
.category-toggle ion-icon { font-size: 20px; }
.category-toggle:focus-visible, .category-add:focus-visible { outline: 2px solid var(--ion-color-primary); outline-offset: -2px; }
.category-toggle:disabled, .category-add:disabled { opacity: 0.5; cursor: default; }
.category-add { margin-inline: 0; }
ion-reorder { flex: 0 0 32px; width: 32px; margin-inline: 0; }
ion-label { min-width: 0; overflow-wrap: anywhere; }
</style>
