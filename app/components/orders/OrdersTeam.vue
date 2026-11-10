<script setup lang="ts">
import type { OrderStage } from '~/composables/useLiveOrders'

/** Live orders for a Team admin (Live orders 1): count cards, the live orders, "ask a manager" note. */
const { orders, stats } = useLiveOrders()

const STAGE_ORDER: Record<OrderStage, number> = { 'new': 0, 'preparing': 1, 'on-the-way': 2, 'delivered': 3 }

// Orders still moving, by stage, late ones first. Delivered orders are counted in the last card.
const rows = computed(() => orders.value
  .filter(order => order.stage !== 'delivered')
  .sort((a, b) => STAGE_ORDER[a.stage] - STAGE_ORDER[b.stage] || Number(b.timeTone !== 'normal') - Number(a.timeTone !== 'normal')))
</script>

<template>
  <div>
    <ul class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <li
        class="rounded-card border bg-surface px-4 py-4 md:px-5 md:py-5"
        :class="stats.notAccepted ? 'border-danger-line' : 'border-line'"
      >
        <p class="flex items-center gap-2 text-[15px] leading-[normal] text-soft">
          <IconClock
            :size="16"
            class="shrink-0"
          />Not accepted yet
        </p>
        <p
          class="mt-3 text-h1 leading-none"
          :class="stats.notAccepted ? 'text-danger' : 'text-ink'"
        >
          {{ stats.notAccepted }}
        </p>
        <p class="mt-3 text-sm leading-[1.35] text-soft">
          Over 3 minutes · call the vendor
        </p>
      </li>
      <li class="rounded-card border border-line bg-surface px-4 py-4 md:px-5 md:py-5">
        <p class="flex items-center gap-2 text-[15px] leading-[normal] text-soft">
          <IconStore
            :size="16"
            class="shrink-0"
          />Preparing
        </p>
        <p class="mt-3 text-h1 leading-none text-ink">
          {{ stats.preparing }}
        </p>
        <p class="mt-3 text-sm leading-[1.35] text-soft">
          {{ stats.preparingLate }} past their ready time
        </p>
      </li>
      <li class="rounded-card border border-line bg-surface px-4 py-4 md:px-5 md:py-5">
        <p class="flex items-center gap-2 text-[15px] leading-[normal] text-soft">
          <IconBike
            :size="16"
            class="shrink-0"
          />On the way
        </p>
        <p class="mt-3 text-h1 leading-none text-ink">
          {{ stats.onTheWay }}
        </p>
        <p class="mt-3 text-sm leading-[1.35] text-soft">
          {{ stats.onTheWayLate }} over 45 minutes
        </p>
      </li>
      <li class="rounded-card border border-line bg-surface px-4 py-4 md:px-5 md:py-5">
        <p class="flex items-center gap-2 text-[15px] leading-[normal] text-soft">
          <IconPackage class="shrink-0" />Delivered today
        </p>
        <p class="mt-3 text-h1 leading-none text-ink">
          {{ stats.deliveredToday }}
        </p>
        <p class="mt-3 text-sm leading-[1.35] text-soft">
          {{ stats.awaitingConfirm }} waiting for customer
        </p>
      </li>
    </ul>

    <div class="mt-5 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Live orders
        </caption>
        <colgroup>
          <col class="w-[11%]">
          <col class="w-[20%]">
          <col class="w-[10.5%]">
          <col class="w-[13.5%]">
          <col class="w-[17.5%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[46px] border-b border-line text-xs uppercase tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[21px] font-bold"
            >
              Order
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Vendor
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Stage
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Time in stage
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Customer
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="order in rows"
            :key="order.id"
            class="border-b border-line last:border-0"
            :class="{ 'bg-row-problem': order.stage === 'new' }"
          >
            <td class="h-16 py-2 pl-[21px] pr-3 text-[15px] font-bold leading-[normal] text-ink">
              {{ order.id }}
            </td>
            <td class="truncate py-2 pr-3 text-[15px] leading-[normal] text-ink">
              {{ order.vendor }}
            </td>
            <td class="py-2 pr-3">
              <OrdersStageTag :stage="order.stage" />
            </td>
            <td class="py-2 pr-3">
              <OrdersTime
                :text="order.time"
                :tone="order.timeTone"
              />
            </td>
            <td class="truncate py-2 pr-3 text-[15px] leading-[normal] text-soft">
              {{ order.customer }} · {{ order.area }}
            </td>
            <td class="py-2 pr-[21px]">
              <div class="flex flex-wrap justify-end gap-1.5">
                <OrdersAction
                  v-for="action in teamActions(order)"
                  :key="action.kind"
                  :kind="action.kind"
                  :primary="action.primary"
                  :order="order.id"
                />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <OrdersCard
        v-for="order in rows"
        :key="order.id"
        :order="order"
        :actions="teamActions(order)"
      />
    </ul>

    <p class="mt-5 flex items-start gap-3 rounded-card border border-dashed border-field px-5 py-3 text-[15px] leading-[1.45] text-soft">
      <IconLock
        :size="16"
        class="mt-[3px] shrink-0"
      />
      Need refunds or vendor changes? Ask an Operations Manager. They can add modules to your account.
    </p>
  </div>
</template>
