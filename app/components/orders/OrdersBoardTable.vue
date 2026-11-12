<script setup lang="ts">
import type { LiveOrder, OrdersTab } from '~/composables/useLiveOrders'

/** Live orders rows (xl). `head` = show column headings (the "Needs attention" box has none). */
withDefaults(defineProps<{ orders: readonly LiveOrder[], tab: OrdersTab, caption: string, head?: boolean }>(), { head: false })
defineEmits<{ callShop: [order: LiveOrder] }>()
</script>

<template>
  <table class="w-full table-fixed text-left">
    <caption class="sr-only">
      {{ caption }}
    </caption>
    <colgroup>
      <col class="w-[10.5%]">
      <col class="w-[14.5%]">
      <col class="w-[10.5%]">
      <col class="w-[10%]">
      <col class="w-[15.5%]">
      <col class="w-[11.5%]">
      <col>
    </colgroup>
    <thead
      v-if="head"
      class="bg-table-head"
    >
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
          Shop
        </th>
        <th
          scope="col"
          class="font-bold"
        >
          Customer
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
          {{ TIME_HEADINGS[tab] }}
        </th>
        <th
          scope="col"
          class="font-bold"
        >
          Paid with
        </th>
        <th scope="col">
          <span class="sr-only">Actions</span>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="order in orders"
        :key="order.id"
        class="border-b border-line last:border-0"
      >
        <td class="h-[62px] py-2.5 pl-[21px] pr-3 leading-[normal]">
          <p class="text-[15px] font-bold text-ink">
            {{ order.id }}
          </p>
          <p
            v-if="order.orderNote"
            class="mt-1 truncate text-table text-faint"
          >
            {{ order.orderNote }}
          </p>
        </td>
        <td class="py-2.5 pr-3 leading-[normal]">
          <p class="text-[15px] font-semibold text-ink">
            {{ order.shop }}
          </p>
          <p
            v-if="order.shopNote"
            class="mt-1 truncate text-table text-soft"
          >
            {{ order.shopNote }}
          </p>
        </td>
        <td class="py-2.5 pr-3 leading-[normal]">
          <p class="truncate text-[15px] font-semibold text-ink">
            {{ order.customer }}
          </p>
          <p class="mt-1 truncate text-table text-soft">
            {{ order.area }}
          </p>
        </td>
        <td class="py-2.5 pr-3">
          <OrdersStageTag :stage="order.stage" />
        </td>
        <td class="py-2.5 pr-3">
          <OrdersTime
            :text="timeText(order, tab)"
            :tone="order.timeTone"
          />
        </td>
        <td class="truncate py-2.5 pr-3 text-[15px] leading-[normal] text-soft">
          {{ order.paidWith }}
        </td>
        <td class="py-2.5 pr-[21px]">
          <div class="flex flex-wrap justify-end gap-1.5">
            <OrdersAction
              v-for="action in orderActions(order)"
              :key="action.kind"
              :kind="action.kind"
              :primary="action.primary"
              :order="order.id"
              @call-shop="$emit('callShop', order)"
            />
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</template>
