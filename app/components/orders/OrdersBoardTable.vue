<script setup lang="ts">
import type { LiveOrderRow, LiveOrdersTab } from '#shared/types/admin-api'

/** Live orders rows (xl and up). Phones and tablets get OrdersCard. */
defineProps<{ orders: readonly LiveOrderRow[], tab: LiveOrdersTab, now: number, late: ReadonlySet<string> }>()
</script>

<template>
  <table class="w-full table-fixed text-left">
    <caption class="sr-only">
      Live orders
    </caption>
    <colgroup>
      <col class="w-[10.5%]">
      <col class="w-[17%]">
      <col class="w-[15%]">
      <col class="w-[10%]">
      <col class="w-[17%]">
      <col class="w-[15%]">
      <col>
    </colgroup>
    <thead class="bg-table-head">
      <tr class="h-[46px] border-b border-line text-xs uppercase tracking-[0.03em] text-faint">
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
          <span class="flex items-center gap-2">
            Paid with
            <BaseTag
              tone="warning"
              class="normal-case tracking-normal"
            >Coming soon</BaseTag>
          </span>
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
        <td class="h-[62px] py-2.5 pl-[21px] pr-3 text-[15px] font-bold leading-[normal] text-ink">
          {{ order.code }}
        </td>
        <td class="py-2.5 pr-3 leading-[normal]">
          <p class="truncate text-[15px] font-semibold text-ink">
            {{ order.shopName }}
          </p>
          <p class="mt-1 truncate text-table text-soft">
            {{ shopNote(order, now) }}
          </p>
        </td>
        <td class="py-2.5 pr-3 leading-[normal]">
          <p class="truncate text-[15px] font-semibold text-ink">
            {{ order.customerName }}
          </p>
          <p class="mt-1 truncate text-table text-soft">
            {{ order.area }}
          </p>
        </td>
        <td class="py-2.5 pr-3">
          <OrdersStageTag :stage="order.stage" />
        </td>
        <td class="py-2.5 pr-3">
          <OrdersTime v-bind="timeCell(order, tab, now, late.has(order.id))" />
        </td>
        <td class="py-2.5 pr-3 text-[15px] text-faint">
          <span aria-hidden="true">—</span><span class="sr-only">Coming soon</span>
        </td>
        <td class="py-2.5 pr-[21px]">
          <div class="flex justify-end">
            <OrdersOpen
              :id="order.id"
              :code="order.code"
            />
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</template>
