<template>
  <BlockInjuredLimb :limb-key="limbKey">
    <template v-if="$slots.trigger" #trigger="{ open }"><slot name="trigger" :open="open" /></template>
  </BlockInjuredLimb>
</template>
<script setup lang="ts">
import type { ArmKey } from '@/data/blocks/injuries'
import BlockInjuredLimb from './BlockInjuredLimb.vue'
defineProps<{ limbKey: ArmKey }>()
</script>
