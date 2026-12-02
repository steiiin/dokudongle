import { createApp, defineComponent, h, ref } from 'vue'
import { createPinia } from 'pinia'
import { IonicVue, IonApp, IonContent, IonItem } from '@ionic/vue'
import DodoInputText from '../../../src/components/inputs/DodoInputText.vue'
import DodoInputTextArea from '../../../src/components/inputs/DodoInputTextArea.vue'
import { EnhanceableText } from '../../../src/types/protocol/input'
import { PROOFREADING_SETTINGS_KEY, useProofreadingSettingsStore } from '../../../src/store/proofreading-settings'
import { saveStoredValue } from '../../../src/store/persistence'
import { proofreadingManager } from '../../../src/services/proofreading/ProofreadingManager'
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'

const pinia = createPinia()
// Set the persisted preference before hydration, just as on a fresh app launch.
await saveStoredValue(PROOFREADING_SETTINGS_KEY, {
  version: 1, mode: new URLSearchParams(location.search).has('system') ? 'system' : 'app',
})
const settings = useProofreadingSettingsStore(pinia)
await settings.hydrate()
createApp(defineComponent({
  setup() {
    const text = ref(''), notes = ref(new EnhanceableText(''))
    return () => h(IonApp, {}, () => h(IonContent, {}, () => [
      h('div', { style: 'padding: 20px; max-width: 650px;' }, [
        h('button', { id: 'system', onClick: () => settings.setMode('system') }, 'System'),
        h('button', { id: 'app-mode', onClick: () => settings.setMode('app') }, 'App'),
        h('output', { id: 'engine-status' }, proofreadingManager.state.status),
        h('output', { id: 'mode' }, settings.mode),
        h(IonItem, {}, () => h(DodoInputText, { label: 'Freitext', imeDictionary: {}, modelValue: text.value,
          'onUpdate:modelValue': (value: string) => { text.value = value } })),
        h(DodoInputTextArea, { title: 'Notizen', assistContextId: 'situation', modelValue: notes.value,
          'onUpdate:modelValue': (value: EnhanceableText) => { notes.value = value } }),
      ]),
    ]))
  },
})).use(pinia).use(IonicVue).mount('#app')
