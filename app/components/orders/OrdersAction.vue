<script setup lang="ts">
import type { OrderActionKind } from '~/composables/useLiveOrders'

/**
 * Row action (34 high). `primary` = the one urgent action in a row (green).
 * Open goes to the order page; Call Shop on a not-accepted order opens the delayed-order pop-up
 * (the parent listens to `call-shop`). TODO: Call customer and Resend are display-only for now.
 */
const props = withDefaults(defineProps<{ kind: OrderActionKind, order: string, primary?: boolean }>(), { primary: false })
const emit = defineEmits<{ callShop: [] }>()

const LABELS: Record<OrderActionKind, string> = {
  'call-shop': 'Call Shop',
  'call-customer': 'Call customer',
  'resend': 'Resend',
  'open': 'Open',
}
const label = computed(() => LABELS[props.kind])
const classes = computed(() => [
  'flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-row px-2.5 text-[13.5px] font-bold leading-[normal] transition-[background-color,filter] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30',
  props.primary ? 'bg-primary text-white hover:brightness-95' : 'bg-g-50 text-g-700 hover:bg-g-100',
])
</script>

<template>
  <NuxtLink
    v-if="kind === 'open'"
    :to="`/live-orders/${order}`"
    :class="classes"
    :aria-label="`Open order ${order}`"
  >
    <IconArrowRight :size="14" />
    {{ label }}
  </NuxtLink>
  <button
    v-else
    type="button"
    :class="classes"
    :aria-label="`${label}, order ${order}`"
    @click="kind === 'call-shop' && emit('callShop')"
  >
    <IconCall
      v-if="kind === 'call-shop' || kind === 'call-customer'"
      :size="14"
    />
    <IconWhatsapp
      v-else
      :size="14"
    />
    {{ label }}
  </button>
</template>
