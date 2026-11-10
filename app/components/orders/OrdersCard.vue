<script setup lang="ts">
import type { LiveOrder, OrderAction } from '~/composables/useLiveOrders'

/** One order on phones and tablets (the tables show from xl). */
defineProps<{ order: LiveOrder, actions: OrderAction[], board?: boolean }>()
</script>

<template>
  <li
    class="rounded-card border bg-surface p-4"
    :class="order.stage === 'new' ? 'border-danger-line bg-row-problem' : 'border-line'"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[15px] font-bold leading-[normal] text-ink">
          {{ order.id }}
        </p>
        <p
          v-if="board && order.orderNote"
          class="mt-0.5 text-table leading-[normal] text-faint"
        >
          {{ order.orderNote }}
        </p>
      </div>
      <OrdersStageTag :stage="order.stage" />
    </div>
    <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[15px] leading-[normal]">
      <div class="min-w-0">
        <dt class="sr-only">
          Vendor
        </dt>
        <dd class="truncate font-semibold text-ink">
          {{ order.vendor }}
        </dd>
        <dd
          v-if="board && order.vendorNote"
          class="mt-0.5 truncate text-table text-soft"
        >
          {{ order.vendorNote }}
        </dd>
      </div>
      <div class="min-w-0">
        <dt class="sr-only">
          Customer
        </dt>
        <dd class="truncate text-soft">
          {{ order.customer }} · {{ order.area }}
        </dd>
      </div>
      <div>
        <dt class="sr-only">
          Time in stage
        </dt>
        <dd>
          <OrdersTime
            :text="board ? order.boardTime ?? order.time : order.time"
            :tone="order.timeTone"
          />
        </dd>
      </div>
      <div v-if="board">
        <dt class="sr-only">
          Paid with
        </dt>
        <dd class="text-soft">
          {{ order.paidWith }}
        </dd>
      </div>
    </dl>
    <div class="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
      <OrdersAction
        v-for="action in actions"
        :key="action.kind"
        :kind="action.kind"
        :primary="action.primary"
        :order="order.id"
      />
    </div>
  </li>
</template>
