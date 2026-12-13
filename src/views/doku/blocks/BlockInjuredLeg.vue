<template>
  <BlockInjuredLimb :limb-key="limbKey">
    <template v-if="$slots.trigger" #trigger="{ open }"><slot name="trigger" :open="open" /></template>
  </BlockInjuredLimb>
</template>
<script setup lang="ts">
import type { LegKey } from '@/data/blocks/injuries'
import BlockInjuredLimb from './BlockInjuredLimb.vue'
defineProps<{ limbKey: LegKey }>()
</script>
