import { createApp, defineComponent, h } from 'vue'
import { createPinia } from 'pinia'
import { IonicVue, IonApp, IonContent } from '@ionic/vue'
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import '@ionic/vue/css/palettes/dark.always.css'
import '../../../src/theme/variables.css'
import DodoContainerCard from '../../../src/components/ui/DodoContainerCard.vue'
import FlavorsCard from '../../../src/views/doku/FlavorsCard.vue'
import TasksContainerCard from '../../../src/views/doku/TasksContainerCard.vue'
import { useDokuStore } from '../../../src/store/doku'

const mode = new URLSearchParams(location.search).get('mode') === 'ios' ? 'ios' : 'md'
createApp(defineComponent({
  setup() {
    const store = useDokuStore()
    return () => h(IonApp, {}, () => h(IonContent, {}, () => h('div', {
      style: { maxWidth: '800px', margin: '0 auto' },
    }, [
      h(DodoContainerCard, { id: 'protocol-flavors', title: 'Protokoll' }, () => h(FlavorsCard)),
      h(TasksContainerCard),
      h('output', { id: 'report', style: { display: 'none' } }, store.generatedProtocol),
    ])))
  },
})).use(IonicVue, { mode }).use(createPinia()).mount('#app')
