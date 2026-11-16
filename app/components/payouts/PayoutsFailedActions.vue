<script setup lang="ts">
import type { FailedRow } from '~/composables/usePayouts'

/** Retry now · Send to Equity · Call shop, or "In today's run" · Ledger once the shop fixed it. */
defineProps<{ row: FailedRow, busy: boolean, buttonClass: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <template v-if="row.fix === 'retry'">
      <BaseButton
        size="md"
        :class="buttonClass"
        :loading="busy"
        @click="$emit('retry')"
      >
        Retry now
      </BaseButton>
      <!-- TODO: connect API. Send to the shop's other account and Call shop are display only. -->
      <BaseButton
        v-if="row.otherAccount"
        variant="secondary"
        size="md"
        :class="buttonClass"
      >
        Send to {{ row.otherAccount }}
      </BaseButton>
      <BaseButton
        variant="secondary"
        size="md"
        :class="buttonClass"
      >
        Call shop
      </BaseButton>
    </template>
    <template v-else>
      <span
        class="flex h-[42px] items-center justify-center rounded-input bg-g-50 text-sm font-semibold text-g-700"
        :class="buttonClass"
      >In today's run</span>
      <BaseButton
        variant="secondary"
        size="md"
        :class="buttonClass"
        :to="`/payouts/${row.shopId}`"
      >
        Ledger
      </BaseButton>
    </template>
  </div>
</template>
