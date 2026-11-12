<script setup lang="ts">
import type { OrderDetails } from '~/composables/useLiveOrders'

defineProps<{ money: OrderDetails['money'] }>()
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="money-heading"
  >
    <div class="flex items-baseline justify-between gap-3">
      <h2
        id="money-heading"
        class="text-[17px] font-bold leading-[normal] text-ink"
      >
        Money
      </h2>
      <span
        v-if="money.back"
        class="text-[15px] leading-[normal] text-soft"
      >After the change</span>
    </div>
    <dl class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      <div class="rounded-card bg-table-head p-3.5">
        <dt class="text-sm leading-[normal] text-soft">
          Customer paid
        </dt>
        <dd class="mt-1 text-[22px] font-extrabold leading-[normal] tracking-[-0.02em] text-ink">
          {{ formatKsh(money.paid) }}
        </dd>
        <dd class="mt-1.5 text-sm leading-[1.4] text-soft">
          {{ money.paidNote }}
        </dd>
      </div>
      <div
        v-if="money.back"
        class="rounded-card bg-duplicate-bg p-3.5"
      >
        <dt class="text-sm leading-[normal] text-soft">
          Back to wallet
        </dt>
        <dd class="mt-1 text-[22px] font-extrabold leading-[normal] tracking-[-0.02em] text-duplicate">
          {{ formatKsh(money.back.amount) }}
        </dd>
        <dd class="mt-1.5 text-sm leading-[1.4] text-soft">
          {{ money.back.note }}
        </dd>
      </div>
      <div class="rounded-card bg-table-head p-3.5">
        <dt class="text-sm leading-[normal] text-soft">
          Shop gets
        </dt>
        <dd class="mt-1 text-[22px] font-extrabold leading-[normal] tracking-[-0.02em] text-ink">
          {{ formatKsh(money.shop) }}
        </dd>
        <dd class="mt-1.5 text-sm leading-[1.4] text-soft">
          {{ money.shopNote }}
        </dd>
      </div>
      <div class="rounded-card bg-g-50 p-3.5">
        <dt class="text-sm leading-[normal] text-soft">
          Koko gets
        </dt>
        <dd class="mt-1 text-[22px] font-extrabold leading-[normal] tracking-[-0.02em] text-g-700">
          {{ formatKsh(money.koko) }}
        </dd>
        <dd class="mt-1.5 text-sm leading-[1.4] text-soft">
          {{ money.kokoNote }}
        </dd>
      </div>
    </dl>
  </section>
</template>
