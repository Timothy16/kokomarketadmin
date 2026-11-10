<script setup lang="ts">
import type { OrderActionKind } from '~/composables/useLiveOrders'

/**
 * Row action (34 high). `primary` = the one urgent action in a row (green).
 * TODO: display only until calling, notes and the order page are designed.
 */
const props = withDefaults(defineProps<{ kind: OrderActionKind, order: string, primary?: boolean }>(), { primary: false })

const LABELS: Record<OrderActionKind, string> = {
  'call-vendor': 'Call vendor',
  'call-customer': 'Call customer',
  'whatsapp': 'WhatsApp',
  'resend': 'Resend',
  'note': 'Note',
  'open': 'Open',
}
const label = computed(() => LABELS[props.kind])
</script>

<template>
  <button
    type="button"
    class="flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-row px-2.5 text-[13.5px] font-bold leading-[normal] transition-[background-color,filter] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
    :class="primary ? 'bg-primary text-white hover:brightness-95' : 'bg-g-50 text-g-700 hover:bg-g-100'"
    :aria-label="`${label}, order ${order}`"
  >
    <IconCall
      v-if="kind === 'call-vendor' || kind === 'call-customer'"
      :size="14"
    />
    <IconWhatsapp
      v-else-if="kind === 'whatsapp' || kind === 'resend'"
      :size="14"
    />
    <IconPencil
      v-else-if="kind === 'note'"
      :size="14"
    />
    <IconArrowRight
      v-else
      :size="14"
    />
    {{ label }}
  </button>
</template>
