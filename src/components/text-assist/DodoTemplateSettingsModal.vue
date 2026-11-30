<template>
  <IonModal :is-open="isOpen" :can-dismiss="!busy && !editing && !dragging" aria-label="Text-Vorlagen" data-testid="template-settings" @didDismiss="dismiss">
    <IonHeader>
      <IonToolbar class="dd-modal-header-toolbar">
        <IonButtons slot="start">
          <IonButton :disabled="busy || dragging" aria-label="Zurück" title="Zurück" @click="back">
            <IonIcon slot="icon-only" :icon="chevronBackOutline" aria-hidden="true" />
          </IonButton>
        </IonButtons>
        <IonTitle>{{ contextId ? TEMPLATE_FIELDS[contextId] : 'Text-Vorlagen' }}</IonTitle>
      </IonToolbar>
      <IonProgressBar v-if="settings.saving" type="indeterminate" />
    </IonHeader>
    <IonContent>
      <template v-if="!contextId">
        <IonCard v-for="(label, key) in TEMPLATE_FIELDS" :key="key" :data-template-field="key">
          <IonCardHeader><IonCardTitle>{{ label }}</IonCardTitle></IonCardHeader>
          <IonCardContent class="with-list">
            <IonList lines="none">
              <IonItem button detail @click="openField(key)">
                <IonLabel>Vorlagen bearbeiten <p>{{ templateCount(key) }} {{ templateCount(key) === 1 ? 'Vorlage' : 'Vorlagen' }}</p></IonLabel>
              </IonItem>
            </IonList>
          </IonCardContent>
        </IonCard>
      </template>
      <template v-else>
        <p class="ion-padding-horizontal">Zum Bearbeiten auf einen Eintrag tippen. Kategorien über den Pfeil aufklappen. Am Griff innerhalb einer Kategorie sortieren.</p>
        <IonList>
          <DodoTemplateTree :nodes="nodes" :expanded="expanded" :disabled="busy || !!editing" :dragging="dragging"
            @edit="edit" @toggle="toggle" @collapse="expanded.delete($event)" @add="add" @reorder="reorder" @dragging="dragging = $event" />
        </IonList>
        <p v-if="!nodes.length" class="ion-padding-horizontal">Noch keine Vorlagen.</p>
        <div class="editor-actions ion-padding">
          <IonButton expand="block" fill="outline" :disabled="busy || dragging" @click="add('category')">
            Kategorie hinzufügen
          </IonButton>
          <IonButton expand="block" fill="outline" :disabled="busy || dragging" @click="add('template')">
            Vorlage hinzufügen
          </IonButton>
          <IonButton expand="block" fill="clear" :disabled="busy || dragging" @click="reset">Standard wiederherstellen</IonButton>
          <IonText v-if="error && !editing" color="danger"><p role="alert">{{ error }}</p></IonText>
        </div>
      </template>
    </IonContent>
  </IonModal>
  <IonModal :is-open="!!editing" :can-dismiss="!busy" aria-label="Vorlageneintrag bearbeiten" data-testid="template-entry-editor" @didDismiss.stop="cancelEdit">
    <IonHeader>
      <IonToolbar class="dd-modal-header-toolbar">
        <IonButtons slot="start">
          <IonButton :disabled="busy" aria-label="Abbrechen" title="Abbrechen" @click="cancelEdit">
            <IonIcon slot="icon-only" :icon="closeOutline" aria-hidden="true" />
          </IonButton>
        </IonButtons>
        <IonTitle>{{ editing?.kind === 'category' ? 'Kategorie' : 'Vorlage' }} {{ isNew ? 'hinzufügen' : 'bearbeiten' }}</IonTitle>
        <IonButtons slot="end">
          <IonButton color="success" :disabled="busy || !valid" @click="save">Speichern</IonButton>
        </IonButtons>
      </IonToolbar>
      <IonProgressBar v-if="settings.saving" type="indeterminate" />
    </IonHeader>
    <IonContent class="ion-padding">
      <form v-if="editing" class="entry-form" @submit.prevent="save">
        <IonInput v-model="editing.label" :label="editing.kind === 'category' ? 'Kategorie' : 'Bezeichnung'"
          :aria-label="editing.kind === 'category' ? 'Kategorie' : 'Bezeichnung'" label-placement="stacked" fill="solid" :disabled="busy" />
        <IonSelect v-model="parentId" label="Übergeordnete Kategorie" label-placement="stacked" interface="alert" :disabled="busy">
          <IonSelectOption value="">Ohne Kategorie</IonSelectOption>
          <IonSelectOption v-for="parent in templateParentOptions(nodes, editing.id)" :key="parent.node.id" :value="parent.node.id">
            {{ parent.path }}
          </IonSelectOption>
        </IonSelect>
        <template v-if="editing.kind === 'template'">
          <IonTextarea v-model="editing.text" label="Vorlagentext" label-placement="stacked" fill="solid" :auto-grow="true" :rows="3" :disabled="busy" />
          <IonSelect :value="followUpMode(editing)" label="Anschließende Vorschläge" label-placement="stacked"
            interface="alert" :disabled="busy" @ionChange="setFollowUp($event.detail.value)">
            <IonSelectOption value="none">Keine</IonSelectOption>
            <IonSelectOption value="locations">Orts-Snippets</IonSelectOption>
            <IonSelectOption value="words">Eigene Wortliste</IonSelectOption>
          </IonSelect>
          <IonTextarea v-if="typeof editing.followUp === 'object'" :value="editing.followUp.words.join('\n')"
            label="Wortliste" label-placement="stacked" helper-text="Ein Wort oder eine Wortgruppe pro Zeile"
            fill="solid" :auto-grow="true" :rows="4" :disabled="busy"
            @ionInput="editing.followUp.words = ($event.detail.value ?? '').split('\n')" />
        </template>
        <p v-if="!valid" role="status">Bitte {{ editing.kind === 'category' ? 'einen Kategorienamen eingeben' : 'Bezeichnung, Vorlagentext und gegebenenfalls Wortliste vollständig ausfüllen' }}.</p>
        <IonButton v-if="!isNew" class="delete-entry" type="button" fill="outline" color="danger" :disabled="busy"
          :aria-label="`${editing.label} entfernen`" @click="remove">
          <IonIcon slot="start" :icon="trashOutline" aria-hidden="true" />Löschen
        </IonButton>
      </form>
      <IonText v-if="error" color="danger"><p role="alert">{{ error }}</p></IonText>
    </IonContent>
  </IonModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { alertController } from '@ionic/core'
import { chevronBackOutline, closeOutline, trashOutline } from 'ionicons/icons'
import DodoTemplateTree from './DodoTemplateTree.vue'
import DodoTemplateAddIcon from './DodoTemplateAddIcon.vue'
import { useTemplateSettingsStore } from '@/store/template-settings'
import {
  TEMPLATE_FIELDS, cloneTemplates, moveTemplateNode, removeTemplateNode, reorderTemplateNodes,
  templateParentOptions, templateRows, templatesForContext, validTemplates,
  type TemplateContextId, type TemplateNode, type TextTemplate,
} from '@/services/text-assist/templates'

const props = defineProps<{ isOpen: boolean }>()
const emit = defineEmits<{ (event: 'close'): void }>()
const settings = useTemplateSettingsStore()
const contextId = ref<TemplateContextId | null>(null)
const nodes = computed(() => contextId.value ? settings.config.fields[contextId.value] : [])
const expanded = ref(new Set<string>())
const dragging = ref(false)
const editing = ref<TemplateNode | null>(null)
const isNew = ref(false)
const parentId = ref('')
const confirming = ref(false)
const busy = computed(() => settings.saving || confirming.value)
const error = ref('')
const valid = computed(() => editing.value !== null && validTemplates([editing.value]))
const templateCount = (key: TemplateContextId) => templateRows(settings.config.fields[key]).filter(row => row.node.kind === 'template').length
const followUpMode = (node: TextTemplate) => typeof node.followUp === 'object' ? 'words' : node.followUp ?? 'none'

function clear() {
  contextId.value = null
  editing.value = null
  expanded.value.clear()
  dragging.value = false
  error.value = ''
}
function openField(key: TemplateContextId) {
  clear()
  contextId.value = key
}
function back() {
  if (busy.value || dragging.value || editing.value) return
  if (contextId.value) clear()
  else emit('close')
}
function dismiss() {
  clear()
  emit('close')
}
function toggle(id: string) {
  if (busy.value || dragging.value) return
  if (expanded.value.has(id)) expanded.value.delete(id)
  else expanded.value.add(id)
}
function edit(id: string) {
  if (busy.value || dragging.value) return
  const row = templateRows(nodes.value).find(row => row.node.id === id)
  if (!row) return
  editing.value = cloneTemplates([row.node])[0]
  parentId.value = row.parentId ?? ''
  isNew.value = false
  error.value = ''
}
function add(kind: TemplateNode['kind'], parent: string | null = null) {
  if (busy.value || dragging.value) return
  const id = crypto.randomUUID()
  editing.value = kind === 'category' ? { kind, id, label: '', children: [] } : { kind, id, label: '', text: '' }
  parentId.value = parent ?? ''
  isNew.value = true
  error.value = ''
}
function cancelEdit() {
  if (busy.value) return
  editing.value = null
  error.value = ''
}
function setFollowUp(value: string) {
  if (editing.value?.kind !== 'template') return
  if (value === 'none') delete editing.value.followUp
  else editing.value.followUp = value === 'locations' ? 'locations' : { kind: 'words', words: [] }
}
async function persist(next: readonly TemplateNode[]) {
  if (!contextId.value || busy.value) return false
  error.value = ''
  try {
    await settings.saveField(contextId.value, next)
    return true
  } catch {
    error.value = 'Die Vorlagen konnten nicht gespeichert werden. Bitte erneut versuchen.'
    return false
  }
}
async function save() {
  if (!editing.value || !valid.value || busy.value) return
  const node = cloneTemplates([editing.value])[0]
  const replace = (items: readonly TemplateNode[]): TemplateNode[] => items.map(item => item.id === node.id ? node
    : item.kind === 'category' ? { ...item, children: replace(item.children) } : item)
  const next = isNew.value ? [...cloneTemplates(nodes.value), node] : replace(nodes.value)
  if (await persist(moveTemplateNode(next, node.id, parentId.value || null))) {
    if (parentId.value) expanded.value.add(parentId.value)
    cancelEdit()
  }
}
async function confirm(header: string, message: string, action: string) {
  confirming.value = true
  try {
    const alert = await alertController.create({
      header, message,
      buttons: [{ text: 'Abbrechen', role: 'cancel' }, { text: action, role: 'confirm' }],
    })
    await alert.present()
    return (await alert.onDidDismiss()).role === 'confirm'
  } finally { confirming.value = false }
}
async function remove() {
  if (!editing.value || isNew.value || busy.value) return
  const node = editing.value
  if (!await confirm(node.kind === 'category' ? 'Kategorie löschen?' : 'Vorlage löschen?',
    node.kind === 'category' ? 'Die Kategorie wird gelöscht. Ihre Untereinträge bleiben erhalten und werden in die übergeordnete Ebene verschoben.'
      : 'Soll diese Vorlage wirklich gelöscht werden?', 'Löschen')) return
  if (await persist(removeTemplateNode(nodes.value, node.id))) {
    expanded.value.delete(node.id)
    cancelEdit()
  }
}
async function reorder(fromId: string, toId: string) {
  if (busy.value || editing.value) return
  const rows = templateRows(nodes.value)
  const from = rows.findIndex(row => row.node.id === fromId)
  const to = rows.findIndex(row => row.node.id === toId)
  if (from < 0 || to < 0 || from === to || rows[from].parentId !== rows[to].parentId) return
  await persist(reorderTemplateNodes(nodes.value, from, to))
}
async function reset() {
  if (!contextId.value || busy.value || dragging.value) return
  if (!await confirm('Standard wiederherstellen?', 'Die Vorlagen dieses Feldes werden durch die Standardwerte ersetzt und sofort gespeichert.', 'Wiederherstellen')) return
  if (await persist(templatesForContext(contextId.value))) expanded.value.clear()
}
watch(() => props.isOpen, clear)
</script>

<style scoped>
.entry-form { display: grid; gap: 0.75rem; }
.entry-form ion-input { min-width: 0; }
.delete-entry { justify-self: start; }
.editor-actions ion-button { height: auto; min-height: 44px; white-space: normal; }
</style>
