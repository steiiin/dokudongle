<template>

    <SampleInjuries v-if="ctx.isTrauma" />

    <template v-if="ctx.isTrauma">
      <template v-for="key in activeInjuredLimbs" :key="key">
        <BlockInjuredArm v-if="key === 'armLeft' || key === 'armRight'" :limb-key="key" />
        <BlockInjuredLeg v-else :limb-key="key" />
      </template>
    </template>
    <hr v-if="ctx.isTrauma">

    <BlockKopfschmerzCard v-if="ctx.requireSampleSymptoms && !ctx.isTrauma && ctx.hasHeadache" />

    <BlockSehenCard v-if="ctx.requireSampleSymptoms && store.doku.xabcDe.vision.matches(true)" />

    <BlockSchwindelCard
      v-if="ctx.requireSampleSymptoms && ctx.hasDizziness && store.doku.xabcDe.dizziness === 'gerichteter'" />

    <BlockExcretionsBowelsCard
      v-if="ctx.requireSampleSymptoms && store.doku.xabcdE.excretions.isAssessed && store.doku.xabcdE.excretions.value.bowelAbnormalities" />
    <BlockExcretionsUrinaryCard
      v-if="ctx.requireSampleSymptoms && store.doku.xabcdE.excretions.isAssessed && store.doku.xabcdE.excretions.value.urinaryAbnormalities" />

    <BlockBauchschmerzCard v-if="ctx.requireSampleSymptoms && !ctx.isTrauma && ctx.hasAbdominalIssue" />

    <DodoInputTextArea v-model="store.doku.sampler.symptoms.additionalSymptoms"
      assist-context-id="sampler.symptoms"
      :blocks="store.textAreaBlocks.filter(block => block.target === 'sampler.symptoms.additionalSymptoms')"
      @activation-change="store.setTextAreaBlockActive"
      title="Symptome" placeholder="Beschreibe ..."
      :quickieKeys="quickieKeys">
      Zusätzliche Symptome beschreiben, die weder in Situation, noch ABCDE erfasst wurden, oder<br>
      Infos ergänzen.
    </DodoInputTextArea>

</template>

<script setup lang="ts">

import { computed } from 'vue'

import { useDokuStore } from '@/store/doku'
import { QU_SYM_OPQRST } from '@/data/quickies'
import BlockSchwindelCard from '../blocks/BlockSchwindelCard.vue'
import BlockKopfschmerzCard from '../blocks/BlockKopfschmerzCard.vue'
import BlockSehenCard from '../blocks/BlockSehenCard.vue'
import BlockExcretionsBowelsCard from '../blocks/BlockExcretionsBowelsCard.vue'
import BlockExcretionsUrinaryCard from '../blocks/BlockExcretionsUrinaryCard.vue'
import BlockBauchschmerzCard from '../blocks/BlockBauchschmerzCard.vue'
import { limbKeys } from '@/data/blocks/injuries'
import BlockInjuredArm from '../blocks/BlockInjuredArm.vue'
import BlockInjuredLeg from '../blocks/BlockInjuredLeg.vue'
import SampleInjuries from './SampleInjuries.vue'

const store = useDokuStore()
const ctx = computed(() => store.context)
const activeInjuredLimbs = computed(() => limbKeys.filter(key => store.doku.sampler.symptoms.trauma.limbs[key].isInjured))

// ############################################################################

const quickieKeys = [QU_SYM_OPQRST]

</script>
<style scoped>

  hr {
    border-top: 1px solid var(--card-bg);
  }

</style>
