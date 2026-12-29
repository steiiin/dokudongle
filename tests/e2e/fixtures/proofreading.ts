import { createApp, defineComponent, h, ref } from 'vue'
import { createPinia } from 'pinia'
import { IonicVue, IonApp, IonContent, IonItem } from '@ionic/vue'
import DodoInputText from '../../../src/components/inputs/DodoInputText.vue'
import DodoInputTextOptional from '../../../src/components/inputs/DodoInputTextOptional.vue'
import DodoInputSelectChips from '../../../src/components/inputs/DodoInputSelectChips.vue'
import type { SelectValue } from '../../../src/components/inputs/DodoInputSelect.vue'
import DodoInputTextArea from '../../../src/components/inputs/DodoInputTextArea.vue'
import { EnhanceableText } from '../../../src/types/protocol/input'
import { PROOFREADING_SETTINGS_KEY, useProofreadingSettingsStore } from '../../../src/store/proofreading-settings'
import { saveStoredValue } from '../../../src/store/persistence'
import { proofreadingManager } from '../../../src/services/proofreading/ProofreadingManager'
import type { ProofreadingKind } from '../../../src/services/proofreading/types'
import { textAssistService } from '../../../src/services/text-assist'
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import '../../../src/theme/variables.css'

const params = new URLSearchParams(location.search)
const controlledPopover = params.has('popover')
if (controlledPopover) {
  // Ionic Storage also persists across Cypress visits, including correction rejections.
  await textAssistService.userDictionary.removeWord('Testfehler')
  // Exercise the real session, editor and Ionic controls with predictable suggestions.
  const replacements = [
    ...Array.from({ length: 10 }, (_, index) => `Vorschlag ${String(index + 1).padStart(2, '0')}`),
    'Ein besonders langer Korrekturvorschlag mit mehreren Wörtern und zusätzlicher Erklärung',
    'EinSehrLangerKorrekturvorschlagOhneLeerzeichenDerAuchAufSchmalenDisplaysVollständigLesbarBleibenSoll',
  ].slice(0, Number(params.get('count') ?? 12))
  const kind: ProofreadingKind = params.get('kind') === 'grammar' ? 'grammar' : 'spelling'
  proofreadingManager.initialize = async () => { proofreadingManager.state.status = 'ready' }
  proofreadingManager.check = async request => ({ ...request, issues: request.segments.flatMap(segment => {
    const offset = segment.text.indexOf('Testfehler')
    return offset < 0 ? [] : [{
      start: segment.start + offset, end: segment.start + offset + 'Testfehler'.length,
      original: 'Testfehler', replacements: [...replacements], kind,
      ruleId: 'POPOVER_FIXTURE', message: 'Bitte prüfen Sie dieses Wort.', action: 'suggest',
    }]
  }) })
}

const pinia = createPinia()
// Set the persisted preference before hydration, just as on a fresh app launch.
await saveStoredValue(PROOFREADING_SETTINGS_KEY, {
  version: 1, mode: params.has('system') ? 'system' : 'app',
})
const settings = useProofreadingSettingsStore(pinia)
await settings.hydrate()
createApp(defineComponent({
  setup() {
    const text = ref(controlledPopover ? 'Testfehler' : ''), notes = ref(new EnhanceableText(''))
    const enabled = ref(false)
    const selected = ref<SelectValue[]>(['Bekannt', text.value])
    const assistReady = ref(false)
    void textAssistService.initialize().then(() => { assistReady.value = true })
    return () => h(IonApp, {}, () => h(IonContent, {}, () => [
      h('div', { style: 'padding: 20px; max-width: 650px;' }, [
        h('button', { id: 'system', onClick: () => settings.setMode('system') }, 'System'),
        h('button', { id: 'app-mode', onClick: () => settings.setMode('app') }, 'App'),
        h('output', { id: 'engine-status' }, proofreadingManager.state.status),
        h('output', { id: 'assist-status' }, assistReady.value ? 'ready' : 'loading'),
        h('output', { id: 'mode' }, settings.mode),
        ...(params.get('field') === 'optional' ? [
          h(DodoInputTextOptional, { toggleLabel: 'Sensibilität gestört?', toggle: enabled.value,
            textLabel: 'Wie?', text: text.value, proofreading: true,
            'onUpdate:toggle': (value: boolean) => { enabled.value = value },
            'onUpdate:text': (value: string) => { text.value = value } }),
          h('output', { id: 'field-value' }, text.value),
          h('output', { id: 'field-active' }, String(enabled.value)),
        ] : params.get('field') === 'chips' ? [
          h(DodoInputSelectChips, { label: 'Sehbeschwerden', modelValue: selected.value, options: ['Bekannt'],
            allowCustom: true, customMode: 'append', proofreading: true,
            'onUpdate:modelValue': (value: SelectValue[]) => { selected.value = value } }),
          h('output', { id: 'field-value' }, selected.value.join('|')),
        ] : [h(IonItem, {}, () => h(DodoInputText, { label: 'Freitext', imeDictionary: {}, modelValue: text.value,
          'onUpdate:modelValue': (value: string) => { text.value = value } })),
        h(DodoInputTextArea, { title: 'Notizen', assistContextId: 'situation', modelValue: notes.value,
          'onUpdate:modelValue': (value: EnhanceableText) => { notes.value = value } }),
        ]),
      ]),
    ]))
  },
})).use(pinia).use(IonicVue, { mode: params.get('ionicMode') === 'ios' ? 'ios' : 'md' }).mount('#app')
