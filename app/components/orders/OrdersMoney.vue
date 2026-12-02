<script setup lang="ts">
import type { LiveOrderDetail } from '#shared/types/admin-api'

/** Money: what the customer paid, the items, and (Coming soon) what the Shop and Koko get. */
const props = defineProps<{ total: LiveOrderDetail['total'], items: LiveOrderDetail['items'] }>()

const money = (minor: number) => formatMinor(minor, props.total.currency)
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="money-heading"
  >
    <h2
      id="money-heading"
      class="text-[17px] font-bold leading-[normal] text-ink"
    >
      Money
    </h2>
    <div class="mt-4 rounded-card bg-table-head p-3.5">
      <p class="text-sm leading-[normal] text-soft">
        Customer paid
      </p>
      <p class="mt-1 text-[22px] font-extrabold leading-[normal] tracking-[-0.02em] text-ink">
        {{ money(total.amountMinor) }}
      </p>
    </div>

    <h3 class="mt-4 text-[15px] font-semibold leading-[normal] text-ink">
      Items
    </h3>
    <ul
      v-if="items.length"
      class="mt-1"
    >
      <li
        v-for="(item, index) in items"
        :key="index"
        class="flex items-start justify-between gap-3 border-b border-line py-3 text-[15px] leading-[1.35] last:border-0"
      >
        <div class="min-w-0">
          <p class="break-words text-ink">
            <span class="font-semibold">{{ item.quantity }}×</span> {{ item.name }}
          </p>
          <p
            v-if="itemExtras(item)"
            class="mt-0.5 break-words text-sm text-soft"
          >
            {{ itemExtras(item) }}
          </p>
        </div>
        <span class="shrink-0 font-semibold tabular-nums text-ink">{{ money(item.unitPriceMinor * item.quantity) }}</span>
      </li>
    </ul>
    <p
      v-else
      class="mt-2 text-[15px] text-soft"
    >
      No items.
    </p>

    <div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-card border border-dashed border-field px-3.5 py-3">
      <span class="text-[15px] leading-[normal] text-soft">Shop gets · Koko gets · delivery fee</span>
      <BaseTag tone="warning">
        Coming soon
      </BaseTag>
    </div>
  </section>
</template>
