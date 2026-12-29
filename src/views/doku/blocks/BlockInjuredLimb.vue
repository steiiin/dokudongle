<template>
  <DodoItemModal :label="limbLabels[limbKey]" :state="summary">
    <template #trigger="{ open }">
      <slot name="trigger" :open="(opener?: HTMLElement) => openCard(open, opener)">
        <IonItem button :data-injury-card="limbKey" @click="openCard(open)">
          <IonLabel>{{ limbLabels[limbKey] }}<p>{{ summary }}</p></IonLabel>
        </IonItem>
      </slot>
    </template>
    <DodoLimbDms :limb-key="limbKey" />
    <IonItem v-for="injury in limb.injuries" :key="injury.id" button :data-limb-injury="injury.id" @click="edit(injury)">
      <IonLabel class="ion-text-wrap">{{ renderLimbInjury(limbKey, injury) }}</IonLabel>
    </IonItem>
    <IonButton data-add-limb-injury fill="outline" expand="block" @click="add">Weitere Verletzung</IonButton>
    <div data-injury-editor>
      <IonItemDivider><IonLabel>Wo?</IonLabel></IonItemDivider>
      <IonItem lines="none"><div class="injury-chips">
        <DodoToggleChip v-for="location in locations" :key="location" :model-value="draft.location === location"
          @update:model-value="draft.location = location">{{ location }}</DodoToggleChip>
        <DodoToggleChip :model-value="draft.location === ''" @update:model-value="draft.location = ''">Lokalisation noch unklar</DodoToggleChip>
      </div></IonItem>
      <details class="injury-details" data-injury-precision>
        <summary>Genauer</summary>
        <DodoInputSelect v-if="hasSegment(draft.location)" v-model="draft.segment" label="Abschnitt"
          empty-label="Keine Angabe" :options="['proximal', 'mittig', 'distal']" />
        <DodoInputSelect v-if="draft.location === 'Hand' || draft.location === 'Fuß'" v-model="draft.part" label="Bereich"
          empty-label="Keine Angabe" :options="draft.location === 'Hand' ? handParts : footParts" />
        <DodoInputSelect v-if="draft.location === 'Hand' && draft.part === 'Finger'" v-model="draft.finger"
          label="Finger" empty-label="Keine Angabe" :options="['Daumen', 'Zeigefinger', 'Mittelfinger', 'Ringfinger', 'Kleiner Finger']" />
        <IonItem><DodoInputText proofreading v-model="draft.locationNote" label="Weitere Ortsangabe" placeholder="z. B. innen/außen, genaue Wundlage" /></IonItem>
      </details>

      <IonItemDivider><IonLabel>Was ist auffällig?</IonLabel></IonItemDivider>
      <IonItem lines="none"><div class="injury-chips">
        <DodoToggleChip v-for="finding in injuryFindings" :key="finding" color="warning"
          :model-value="draft.findings.includes(finding)" @update:model-value="toggleFinding(finding, $event)">{{ finding }}</DodoToggleChip>
      </div></IonItem>
      <template v-if="draft.findings.includes('Wunde')">
        <IonItem lines="none"><div class="injury-chips">
          <DodoToggleChip v-for="type in woundTypes" :key="type" :model-value="draft.woundTypes.includes(type)"
            @update:model-value="toggle('woundTypes', type, $event)">{{ type }}</DodoToggleChip>
        </div></IonItem>
        <IonItem><DodoInputText proofreading v-model="draft.woundOther" label="Andere Wundart" /></IonItem>
        <IonItem><DodoInputText proofreading v-model="draft.woundNote" label="Größe / Fremdkörper / Verschmutzung" /></IonItem>
        <DodoInputTextArea v-model="store.doku.Xabcde.description" title="Kritische Blutung"
          trigger-label="Kritische Blutung dokumentieren" assist-context-id="abcde.bleeding"
          :blocks="store.textAreaBlocks.filter(block => block.target === 'Xabcde.description')"
          @activation-change="store.setTextAreaBlockActive" placeholder="Kritische Blutung und Behandlung beschreiben" />
      </template>
      <IonItem v-if="draft.findings.includes('Fehlstellung')" lines="none"><div class="injury-chips">
        <DodoToggleChip v-for="description in deformityDescriptions" :key="description"
          :model-value="draft.deformity.includes(description)" @update:model-value="toggle('deformity', description, $event)">{{ description }}</DodoToggleChip>
      </div></IonItem>
      <details class="injury-details" data-injury-additional>
        <summary>Weitere Befunde</summary>
        <IonItem lines="none"><div class="injury-chips">
          <DodoToggleChip v-for="finding in additionalInjuryFindings" :key="finding" color="warning"
            :model-value="draft.findings.includes(finding)" @update:model-value="toggleFinding(finding, $event)">{{ finding }}</DodoToggleChip>
          <p>Krepitation nur als bereits festgestellten Befund dokumentieren – nicht testen.</p>
        </div></IonItem>
        <IonItem><DodoInputText proofreading v-model="draft.note" label="Sonstiger Befund" /></IonItem>
      </details>
      <IonItemDivider><IonLabel>Optionale Einschätzung</IonLabel></IonItemDivider>
      <IonItem lines="none"><div class="injury-chips">
        <DodoToggleChip v-for="suspicion in injurySuspicions" :key="suspicion" :model-value="draft.suspicions.includes(suspicion)"
          @update:model-value="toggle('suspicions', suspicion, $event)">{{ suspicion }}</DodoToggleChip>
      </div></IonItem>
      <IonButton data-save-limb-injury expand="block" @click="save">Verletzung speichern</IonButton>
      <IonButton v-if="isSaved" data-delete-limb-injury fill="outline" color="danger" expand="block" @click="remove">Verletzung entfernen</IonButton>
    </div>
  </DodoItemModal>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDokuStore } from '@/store/doku'
import {
  additionalInjuryFindings, armLocations, createLimbInjury, deformityDescriptions, footParts, handParts, hasSegment,
  injuryFindings, injurySuspicions, legLocations, limbLabels, renderLimbInjury, woundTypes,
  type InjuryFinding, type LimbInjury, type LimbKey,
} from '@/data/blocks/injuries'
const props = defineProps<{ limbKey: LimbKey }>()
const store = useDokuStore()
const limb = computed(() => store.doku.sampler.symptoms.trauma.limbs[props.limbKey])
const locations = computed(() => props.limbKey.startsWith('arm') ? armLocations : legLocations)
const summary = computed(() => limb.value.injuries.length ? `${limb.value.injuries.length} Verletzungseinträge` : 'Noch keine Details')
const draft = ref(createLimbInjury())
const isSaved = computed(() => limb.value.injuries.some(injury => injury.id === draft.value.id))
function edit(injury: LimbInjury) { draft.value = JSON.parse(JSON.stringify(injury)) as LimbInjury }
function add() { draft.value = createLimbInjury() }
function openCard(open: (opener?: HTMLElement) => void, opener?: HTMLElement) {
  if (limb.value.injuries.length) edit(limb.value.injuries[0])
  else add()
  open(opener)
}
function save() { store.saveLimbInjury(props.limbKey, draft.value) }
function remove() { store.removeLimbInjury(props.limbKey, draft.value.id); add() }
function toggle(field: 'woundTypes' | 'deformity' | 'suspicions', value: string, selected: boolean) {
  draft.value[field] = draft.value[field].filter(entry => entry !== value)
  if (selected) draft.value[field].push(value)
}
function toggleFinding(value: InjuryFinding, selected: boolean) {
  draft.value.findings = draft.value.findings.filter(entry => entry !== value)
  if (selected) draft.value.findings.push(value)
}
</script>

<style scoped>
.injury-chips { display: flex; flex-wrap: wrap; gap: .25rem; padding: .5rem 0; min-width: 0; }
.injury-chips ion-chip { height: auto; min-height: 32px; white-space: normal; }
.injury-details > summary { cursor: pointer; padding: .75rem 1rem; }
.injury-chips p { font-size: .85rem; margin: .25rem 0; }
[data-injury-editor] > ion-button, [data-add-limb-injury] { margin: .75rem 1rem; }
</style>
