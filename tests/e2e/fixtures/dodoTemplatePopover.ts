import { createApp, defineComponent, h, ref } from 'vue'
import { IonicVue, IonApp, IonContent, IonItem, IonLabel, IonList } from '@ionic/vue'
import DodoTemplatePopover from '../../../src/components/text-assist/DodoTemplatePopover.vue'
import type { TemplateNode, TextTemplate } from '../../../src/services/text-assist/templates'
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import '@ionic/vue/css/palettes/dark.class.css'

document.documentElement.classList.toggle('ion-palette-dark', new URLSearchParams(location.search).has('dark'))

const nodes: TemplateNode[] = [{
  kind: 'category', id: 'long-list', label: 'Viele Vorlagen',
  children: Array.from({ length: 24 }, (_, index) => ({
    kind: 'template', id: `template-${index}`, label: `Vorlage ${index + 1}`, text: `Text ${index + 1}`,
  })),
}]

createApp(defineComponent({
  setup() {
    const isOpen = ref(false)
    const anchorEvent = ref<Event>()
    const editor = ref<HTMLTextAreaElement>()
    const text = ref('')
    return () => h(IonApp, {}, () => h(IonContent, {}, () => [
      h(IonList, { id: 'theme-reference', lines: 'none' }, () => h(IonItem, { button: true, detail: false }, () =>
        h(IonLabel, {}, () => 'Standard Ionic item'))),
      h('textarea', { id: 'editor', ref: editor, value: text.value, 'aria-label': 'Text' }),
      h('button', {
        id: 'template-trigger', style: 'position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);',
        onClick: (event: MouseEvent) => {
          anchorEvent.value = event
          editor.value?.focus()
          isOpen.value = true
        },
      }, 'Vorlagen'),
      h(DodoTemplatePopover, {
        isOpen: isOpen.value, anchorEvent: anchorEvent.value, nodes, keyboardNavigation: false,
        onClose: () => { isOpen.value = false },
        onSelect: (template: TextTemplate) => {
          text.value = template.text
          isOpen.value = false
          editor.value?.focus()
        },
        onRetainEditorFocus: () => editor.value?.focus(),
      }),
    ]))
  },
})).use(IonicVue, { mode: 'md' }).mount('#app')
