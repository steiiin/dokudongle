<template>
  <DodoTextSuggestionPanel
    :suggestions="scope?.suggestions.value ?? []"
    @select="scope?.select($event)"
  />
</template>

<script setup lang="ts">
import DodoTextSuggestionPanel from '@/components/text-assist/DodoTextSuggestionPanel.vue'
import { useTextSuggestionScope } from '@/services/text-assist/text-suggestions'

const scope = useTextSuggestionScope()
</script>
