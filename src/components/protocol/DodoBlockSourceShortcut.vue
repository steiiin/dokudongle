<template>
  <component :is="form.component" v-if="available" v-bind="formProps">
    <template #trigger="{ open }">
      <button type="button" class="dd-block-source-shortcut" :data-block-source="source"
        :aria-label="`${form.label} bearbeiten`" :title="`${form.label} bearbeiten`"
        @click.stop.prevent="open($event.currentTarget as HTMLElement)"
        @pointerdown.stop @pointerup.stop @keydown.stop @keyup.stop>
        <IonIcon :icon="openOutline" color="medium" aria-hidden="true" />
      </button>
    </template>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonIcon } from '@ionic/vue'
import { openOutline } from 'ionicons/icons'
import { TEXT_AREA_BLOCK_SOURCES } from '@/data/blocks/text-area-blocks'
import { useDokuStore } from '@/store/doku'
import BlockSchwangerschaftCard from '@/views/doku/blocks/BlockSchwangerschaftCard.vue'
import BlockSchwindelCard from '@/views/doku/blocks/BlockSchwindelCard.vue'
import BlockKopfschmerzCard from '@/views/doku/blocks/BlockKopfschmerzCard.vue'
import BlockSehenCard from '@/views/doku/blocks/BlockSehenCard.vue'
import BlockExcretionsBowelsCard from '@/views/doku/blocks/BlockExcretionsBowelsCard.vue'
import BlockExcretionsUrinaryCard from '@/views/doku/blocks/BlockExcretionsUrinaryCard.vue'
import BlockBauchschmerzCard from '@/views/doku/blocks/BlockBauchschmerzCard.vue'

import BlockInjuredArm from '@/views/doku/blocks/BlockInjuredArm.vue'
import BlockInjuredLeg from '@/views/doku/blocks/BlockInjuredLeg.vue'

const forms = {
  injured_arm_left: { component: BlockInjuredArm, label: 'Linker Arm', props: { limbKey: 'armLeft' } },
  injured_arm_right: { component: BlockInjuredArm, label: 'Rechter Arm', props: { limbKey: 'armRight' } },
  injured_leg_left: { component: BlockInjuredLeg, label: 'Linkes Bein', props: { limbKey: 'legLeft' } },
  injured_leg_right: { component: BlockInjuredLeg, label: 'Rechtes Bein', props: { limbKey: 'legRight' } },
  kopfschmerz: { component: BlockKopfschmerzCard, label: 'Kopfschmerzen' },
  schwangerschaft: { component: BlockSchwangerschaftCard, label: 'Schwangerschaft' },
  schwindel: { component: BlockSchwindelCard, label: 'Schwindel' },
  sehen: { component: BlockSehenCard, label: 'Sehstörungen' },
  excretions_bowel: { component: BlockExcretionsBowelsCard, label: 'Stuhlgang' },
  excretions_urinary: { component: BlockExcretionsUrinaryCard, label: 'Wasserlassen' },
  bauchschmerz: { component: BlockBauchschmerzCard, label: 'Bauchschmerzen' },
} as const

const props = defineProps<{ source: keyof typeof forms }>()
const store = useDokuStore()
const form = computed(() => forms[props.source])
const formProps = computed(() => 'props' in form.value ? form.value.props : {})
const available = computed(() =>
  (props.source === 'schwangerschaft' || store.context.requireSampleSymptoms)
  && TEXT_AREA_BLOCK_SOURCES.find(source => source.id === props.source)!.isAvailable(store.doku))
</script>

<style scoped>
.dd-block-source-shortcut {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  vertical-align: middle;
  margin-inline-start: .25rem;
  padding: .25rem;
  min-width: 1.75rem;
  min-height: 1.75rem;
  border: 0;
  border-radius: .25rem;
  background: transparent;
  /* Ionic select labels disable pointer events; their action must remain clickable. */
  pointer-events: auto;
  cursor: pointer;
}
.dd-block-source-shortcut ion-icon { font-size: 1.1rem; }
.dd-block-source-shortcut:focus-visible {
  outline: 2px solid var(--ion-color-medium);
  outline-offset: 1px;
}
</style>
