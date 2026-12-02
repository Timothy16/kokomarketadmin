<script setup lang="ts">
import type { LiveOrderRow, LiveOrdersTab } from '#shared/types/admin-api'

/** One order on phones and tablets (the table shows from xl). */
defineProps<{ order: LiveOrderRow, tab: LiveOrdersTab, now: number, late: boolean }>()
</script>

<template>
  <li
    class="flex flex-col rounded-card border bg-surface p-4"
    :class="order.stage === 'not_accepted' ? 'border-danger-line bg-row-problem' : 'border-line'"
  >
    <div class="flex items-start justify-between gap-3">
      <p class="text-[15px] font-bold leading-[normal] text-ink">
        {{ order.code }}
      </p>
      <OrdersStageTag :stage="order.stage" />
    </div>
    <dl class="mb-3 mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[15px] leading-[normal]">
      <div class="min-w-0">
        <dt class="sr-only">
          Shop
        </dt>
        <dd class="break-words font-semibold text-ink">
          {{ order.shopName }}
        </dd>
        <dd class="mt-0.5 text-table text-soft">
          {{ shopNote(order, now) }}
        </dd>
      </div>
      <div class="min-w-0">
        <dt class="sr-only">
          Customer
        </dt>
        <dd class="break-words text-ink">
          {{ order.customerName }}
        </dd>
        <dd class="mt-0.5 text-table text-soft">
          {{ order.area }}
        </dd>
      </div>
    </dl>
    <div class="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3">
      <span class="min-w-0">
        <span class="sr-only">{{ TIME_HEADINGS[tab] }}: </span>
        <OrdersTime v-bind="timeCell(order, tab, now, late)" />
      </span>
      <OrdersOpen
        :id="order.id"
        :code="order.code"
      />
    </div>
  </li>
</template>
