<script setup lang="ts">
import type { OrderStage } from '~/composables/useLiveOrders'

defineProps<{ stage: OrderStage }>()

const TONES = { 'new': 'danger', 'preparing': 'warning', 'on-the-way': 'info', 'delivered': 'success' } as const
</script>

<template>
  <BaseTag :tone="TONES[stage]">
    {{ STAGE_LABELS[stage] }}
  </BaseTag>
</template>
