import { createApp, defineComponent, h } from 'vue'
import { createPinia } from 'pinia'
import { IonicVue, IonApp, IonContent } from '@ionic/vue'
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import '../../../src/theme/variables.css'
import SampleMedicationsCard from '../../../src/views/doku/sample/SampleMedicationsCard.vue'
import SampleAllergiesCard from '../../../src/views/doku/sample/SampleAllergiesCard.vue'

const mode = new URLSearchParams(location.search).get('mode') === 'ios' ? 'ios' : 'md'
createApp(defineComponent({
  setup: () => () => h(IonApp, {}, () => h(IonContent, {}, () => [
    h(SampleMedicationsCard), h(SampleAllergiesCard),
  ])),
})).use(IonicVue, { mode }).use(createPinia()).mount('#app')
