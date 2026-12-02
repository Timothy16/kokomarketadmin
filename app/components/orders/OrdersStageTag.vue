<script setup lang="ts">
import type { LiveOrderStage } from '#shared/types/admin-api'

defineProps<{ stage: LiveOrderStage }>()
</script>

<template>
  <BaseTag :tone="STAGE_TAGS[stage].tone">
    {{ STAGE_TAGS[stage].label }}
  </BaseTag>
</template>
