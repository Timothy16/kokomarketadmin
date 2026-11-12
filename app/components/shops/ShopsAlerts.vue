<script setup lang="ts">
import type { ShopAlerts } from '~/composables/useShops'

/** Order alert chips: "WA 2" green, "WA 1" amber (only one number), "WA off" / "Not set" red, "SMS". */
defineProps<{ alerts: ShopAlerts }>()
</script>

<template>
  <span class="flex flex-wrap gap-1.5">
    <BaseTag
      v-if="alerts.whatsapp === null"
      tone="danger"
    >Not set</BaseTag>
    <template v-else>
      <BaseTag :tone="alerts.whatsapp === 0 ? 'danger' : alerts.whatsapp === 1 ? 'warning' : 'success'">
        <span aria-hidden="true">{{ alerts.whatsapp === 0 ? 'WA off' : `WA ${alerts.whatsapp}` }}</span>
        <span class="sr-only">{{ alerts.whatsapp === 0 ? 'WhatsApp alerts off' : `${alerts.whatsapp} WhatsApp ${alerts.whatsapp === 1 ? 'number' : 'numbers'}` }}</span>
      </BaseTag>
      <BaseTag
        v-if="alerts.sms"
        tone="success"
      >SMS</BaseTag>
    </template>
  </span>
</template>
