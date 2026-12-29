import { createApp, defineComponent, h, ref } from 'vue'
import { createPinia } from 'pinia'
import { PROOFREADING_SETTINGS_KEY, useProofreadingSettingsStore } from '../../../src/store/proofreading-settings'
import { proofreadingManager } from '../../../src/services/proofreading/ProofreadingManager'
import { textAssistService } from '../../../src/services/text-assist'
import { saveStoredValue } from '../../../src/store/persistence'
import { IonicVue, IonApp, IonContent, IonSegment, IonSegmentButton, IonLabel } from '@ionic/vue'
import DodoPreviewEditor from '../../../src/components/protocol/DodoPreviewEditor.vue'
import { createPreviewDocument, editPreview, reconcilePreview, resolvePreviewDifference } from '../../../src/utils/preview-document'
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import '@ionic/vue/css/palettes/dark.always.css'

const correctionFixture = new URLSearchParams(location.search).has('proofreading')
if (correctionFixture) {
  await textAssistService.userDictionary.removeWord('Patietn')
  proofreadingManager.initialize = async () => { proofreadingManager.state.status = 'ready' }
  proofreadingManager.check = async request => ({ ...request, issues: request.segments.flatMap(segment =>
    Array.from(segment.text.matchAll(/Patietn/g), match => ({
      start: segment.start + match.index!, end: segment.start + match.index! + match[0].length,
      original: match[0], replacements: ['Patient'], kind: 'spelling', action: 'suggest',
      ruleId: 'GERMAN_SPELLER_RULE', message: 'Schreibweise prüfen',
    })),
  ) })
}
const pinia = createPinia()
await saveStoredValue(PROOFREADING_SETTINGS_KEY, { version: 1, mode: correctionFixture ? 'app' : 'system' })
await useProofreadingSettingsStore(pinia).hydrate()
const extra = '\nWeitere Angaben bleiben unverändert.'.repeat(40)
createApp(defineComponent({
  setup() {
    const mode = ref<'edit' | 'changes'>('edit')
    const composing = ref(false)
    const document = ref(correctionFixture ? createPreviewDocument('Patietn') : editPreview(createPreviewDocument('Patient wach, ruhig.' + extra), 'Patient müde, ruhig.' + extra))
    return () => h(IonApp, {}, () => h(IonContent, {}, () => [
      h(IonSegment, { value: mode.value, disabled: composing.value, 'aria-label': 'Vorschauansicht',
        onIonChange: (event: CustomEvent) => { mode.value = event.detail.value } }, () => [
        h(IonSegmentButton, { value: 'edit' }, () => h(IonLabel, {}, () => 'Bearbeiten')),
        h(IonSegmentButton, { value: 'changes' }, () => h(IonLabel, {}, () => 'Änderungen')),
      ]),
      h('button', { id: 'orientation', onClick: () => {
        document.value = createPreviewDocument('orientiert. ')
      } }, 'Orientierung'),
      h('button', { id: 'qualify', onClick: () => {
        document.value = reconcilePreview(document.value, 'teilweise orientiert. ')
      } }, 'Orientierung ändern'),
      h('button', { id: 'generate', onClick: () => {
        document.value = reconcilePreview(document.value, 'Patient schläfrig, unruhig.' + extra)
      } }, 'Formular ändern'),
      h('button', { id: 'delete', onClick: () => {
        document.value = reconcilePreview(document.value, 'Patient , unruhig.' + extra)
      } }, 'Wort entfernen'),
      h('div', { style: 'height: 70vh; margin-top: 1rem;' }, [h(DodoPreviewEditor, {
        document: document.value, mode: mode.value,
        onCompositionChange: (value: boolean) => { composing.value = value },
        onEdit: (text: string) => { document.value = editPreview(document.value, text) },
        onResolve: (id: string, choice: 'user' | 'generated') => {
          document.value = resolvePreviewDifference(document.value, id, choice)
        },
      })]),
    ]))
  },
})).use(pinia).use(IonicVue, { mode: 'md' }).mount('#app')
