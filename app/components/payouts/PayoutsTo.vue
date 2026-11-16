<script setup lang="ts">
import type { PayoutDestination } from '~/composables/usePayouts'

/** "M-Pesa · 104" with a small green phone badge, or a bank with a blue bank badge. */
defineProps<{ to: PayoutDestination }>()
</script>

<template>
  <span class="inline-flex min-w-0 items-center gap-2.5 whitespace-nowrap text-[15px] leading-[normal] text-ink">
    <span
      class="grid size-[22px] shrink-0 place-items-center rounded-full text-white"
      :class="to.kind === 'mpesa' ? 'bg-pay-mpesa' : 'bg-pay-card'"
      aria-hidden="true"
    >
      <IconPhone
        v-if="to.kind === 'mpesa'"
        :size="13"
      />
      <IconBank
        v-else
        :size="12"
      />
    </span>
    {{ to.label }}
  </span>
</template>
