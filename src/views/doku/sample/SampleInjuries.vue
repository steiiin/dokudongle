<template>
  <div data-symptom-injuries>
    <IonList v-if="injuries.length || legacyInjuries.length" lines="none" class="injury-list">
      <IonItem v-for="(entry, index) in injuries" :key="`structured-${index}`"
        data-injury-entry button @click="editInjury(entry)">
        <IonLabel class="ion-text-wrap">
          <h2>{{ entry.description.trim() || entry.kinds.join(', ') || 'Verletzung' }}</h2>
          <p>{{ injuryDetails(entry) }}</p>
        </IonLabel>
      </IonItem>
      <IonItem v-for="(entry, index) in legacyInjuries" :key="`legacy-${index}`"
        data-injury-entry button @click="editLegacyInjury(index)">
        <IonLabel class="ion-text-wrap">
          <h2>{{ entry || 'Verletzung' }}</h2>
          <p>Ohne Regionszuordnung</p>
        </IonLabel>
      </IonItem>
    </IonList>

    <div class="sample-injury-add">
      <IonButton data-injury-add fill="solid" color="light" expand="block" @click="addInjury">
        <IonIcon slot="start" :icon="addCircle" aria-hidden="true" />
        Verletzungen hinzufügen
      </IonButton>
    </div>

    <IonModal :is-open="isInjuryModalOpen" @did-present="focusInjuryInput" @will-dismiss="cancelInjuryEdit">
      <IonHeader>
        <IonToolbar class="dd-modal-header-toolbar">
          <IonButtons slot="start">
            <IonButton data-injury-cancel @click="cancelInjuryEdit" aria-label="Abbrechen" title="Abbrechen">
              <IonIcon slot="icon-only" :icon="closeOutline" aria-hidden="true" />
            </IonButton>
          </IonButtons>
          <IonTitle type="ios">{{ isNewInjury ? 'Neue Verletzung' : 'Verletzung bearbeiten' }}</IonTitle>
          <IonButtons slot="end">
            <IonButton data-injury-save color="success" :disabled="!isInjuryValid" @click="saveInjury">
              {{ isNewInjury ? 'Hinzufügen' : 'Speichern' }}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonList>
          <IonItem>
            <DodoInputText proofreading ref="injuryInput" v-model="draft.description"
              label="Beschreibung" placeholder="z.B. Platzwunde Stirn" />
          </IonItem>
          <IonItem v-if="showHeadExamples" lines="none">
            <div class="injury-chips">
              <IonChip v-for="example in headExamples" :key="example.label" :color="example.color"
                data-head-injury-example role="button" tabindex="0"
                @click="applyHeadExample(example)" @keydown.enter.prevent="applyHeadExample(example)"
                @keydown.space.prevent="applyHeadExample(example)">{{ example.label }}</IonChip>
            </div>
          </IonItem>
          <template v-if="target.source !== 'legacy'">
            <DodoInputSelect v-model="draft.region" label="Körperregion" :options="regionOptions" />
            <IonItem lines="none">
              <div class="injury-chips">
                <DodoToggleChip v-for="kind in stuInjuryKinds" :key="kind" color="warning"
                  :model-value="draft.kinds.includes(kind)" @update:model-value="toggleKind(kind, $event)">
                  {{ kind }}
                </DodoToggleChip>
              </div>
            </IonItem>
          </template>
        </IonList>
        <IonButton v-if="!isNewInjury" data-injury-delete expand="block" fill="outline" color="danger"
          class="injury-remove" @click="deleteInjury">Entfernen</IonButton>
      </IonContent>
    </IonModal>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { IonButton, IonButtons, IonChip, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonModal, IonTitle, IonToolbar } from '@ionic/vue'
import { addCircle, closeOutline } from 'ionicons/icons'
import DodoInputSelect from '@/components/inputs/DodoInputSelect.vue'
import DodoInputText from '@/components/inputs/DodoInputText.vue'
import DodoToggleChip from '@/components/inputs/DodoToggleChip.vue'
import { useDokuStore } from '@/store/doku'
import { stuInjuryKinds, stuRegions, type StuInjury } from '@/types/protocol/stu'
import { basicCap } from '@/utils/autocorrect/basic'

type InjuryTarget = { source: 'new' } | { source: 'structured'; entry: StuInjury } | { source: 'legacy'; index: number }
const store = useDokuStore()
const injuries = computed(() => store.doku.stu.injuries)
const legacyInjuries = computed(() => store.doku.sampler.symptoms.trauma.injuries)
const isInjuryModalOpen = ref(false)
const target = ref<InjuryTarget>({ source: 'new' })
const emptyInjury = (): StuInjury => ({ region: 'unspecified', kinds: ['Verletzung'], description: '' })
const draft = ref<StuInjury>(emptyInjury())
const injuryInput = ref<InstanceType<typeof DodoInputText> | null>(null)
const isNewInjury = computed(() => target.value.source === 'new')
const isInjuryValid = computed(() => !!draft.value.description.trim()
  || (target.value.source === 'structured' && draft.value.kinds.some(kind => kind !== 'Verletzung')))
const regionOptions = [
  { value: 'unspecified', label: 'Ohne Regionszuordnung' },
  ...Object.entries(stuRegions).map(([value, label]) => ({ value, label })),
]
const headExamples = [
  { label: 'Hämatom', kind: 'Prellmarke', color: 'success' },
  { label: 'KoPlaWu', kind: 'Wunde', color: 'danger' },
]
const showHeadExamples = computed(() => target.value.source !== 'legacy'
  && store.context.isTrauma && store.doku.sampler.symptoms.trauma.head.isInjuryPlausible
  && !draft.value.description.trim() && (draft.value.region === 'unspecified' || draft.value.region === 'head'))

function injuryDetails(entry: StuInjury): string {
  return [entry.region === 'unspecified' ? 'Ohne Regionszuordnung' : stuRegions[entry.region],
    ...entry.kinds.filter(kind => kind !== 'Verletzung')].join(' · ')
}

async function focusInjuryInput() {
  await nextTick()
  if (isInjuryModalOpen.value) injuryInput.value?.setFocus()
}

function addInjury() {
  target.value = { source: 'new' }
  draft.value = emptyInjury()
  isInjuryModalOpen.value = true
}

function editInjury(entry: StuInjury) {
  target.value = { source: 'structured', entry }
  draft.value = { ...entry, kinds: [...entry.kinds] }
  isInjuryModalOpen.value = true
}

function editLegacyInjury(index: number) {
  target.value = { source: 'legacy', index }
  draft.value = { ...emptyInjury(), description: legacyInjuries.value[index] }
  isInjuryModalOpen.value = true
}

function cancelInjuryEdit() {
  isInjuryModalOpen.value = false
}

function saveInjury() {
  if (!isInjuryModalOpen.value || !isInjuryValid.value) return
  const entry = { ...draft.value, description: basicCap(draft.value.description.trim()), kinds: [...draft.value.kinds] }
  if (target.value.source === 'new') {
    injuries.value.push(entry)
  } else if (target.value.source === 'structured') {
    const index = injuries.value.indexOf(target.value.entry)
    if (index < 0) return
    injuries.value.splice(index, 1, entry)
  } else {
    if (target.value.index >= legacyInjuries.value.length) return
    legacyInjuries.value[target.value.index] = entry.description
  }
  if (target.value.source !== 'legacy' && entry.region !== 'unspecified') {
    store.doku.stu.regions[entry.region] = 'examined'
  }
  isInjuryModalOpen.value = false
}

function deleteInjury() {
  if (!isInjuryModalOpen.value) return
  if (target.value.source === 'structured') {
    const index = injuries.value.indexOf(target.value.entry)
    if (index >= 0) injuries.value.splice(index, 1)
  } else if (target.value.source === 'legacy') {
    legacyInjuries.value.splice(target.value.index, 1)
  }
  isInjuryModalOpen.value = false
}

function toggleKind(kind: string, selected: boolean) {
  draft.value.kinds = draft.value.kinds.filter(value => value !== kind)
  if (selected) draft.value.kinds.push(kind)
}

async function applyHeadExample(example: typeof headExamples[number]) {
  if (!showHeadExamples.value) return
  draft.value.region = 'head'
  draft.value.description = example.label
  draft.value.kinds = [...new Set([...draft.value.kinds.filter(kind => kind !== 'Verletzung'), example.kind])]
  await focusInjuryInput()
}
</script>

<style scoped>
.injury-list { padding: .5rem 0 0; }
.injury-chips { display: flex; flex-wrap: wrap; padding: .5rem 0; }
.injury-remove { margin: 1rem; }
ion-chip:focus-visible { outline: 2px solid var(--ion-text-color); outline-offset: 1px; }
</style>
