<script setup lang="ts">
import type { ProblemCase } from '~/composables/useProblemCases'

/** Needs a decision: every open case (Waiting for Shop ones too). Refunds over the approval limit are tinted. */
defineProps<{ cases: readonly ProblemCase[] }>()
const { rules } = useMarketSettings()

const STATUS = {
  decision: { label: 'Needs decision', tone: 'warning' as const },
  shop: { label: 'Waiting for Shop', tone: 'warning' as const },
  approval: { label: 'Needs approval', tone: 'warning' as const },
  closed: { label: 'Closed', tone: 'success' as const },
}
const says = (item: ProblemCase) => item.shopSays === 'waiting'
  ? { label: `Waiting · ${item.hoursLeft} h left`, tone: 'text-warning' }
  : SHOP_SAYS[item.shopSays]
const big = (item: ProblemCase) => item.amount > rules.value.refundApprovalKsh
</script>

<template>
  <div>
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Open problem cases
        </caption>
        <colgroup>
          <col class="w-[10%]">
          <col class="w-[16%]">
          <col class="w-[13.5%]">
          <col class="w-[11%]">
          <col class="w-[16.5%]">
          <col class="w-[12.7%]">
          <col class="w-[12%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Case
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Problem
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Order
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Amount
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Shop says
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Opened
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Status
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in cases"
            :key="item.id"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
            :class="big(item) ? 'bg-row-highlight' : ''"
          >
            <th
              scope="row"
              class="h-16 pl-[19px] pr-3 font-bold text-ink"
            >
              {{ item.id }}
            </th>
            <td class="py-2.5 pr-3">
              <CasesProblem :item="item" />
            </td>
            <td class="py-2.5 pr-3">
              <CasesOrder :item="item" />
            </td>
            <td class="whitespace-nowrap pr-3 font-bold text-ink">
              {{ formatKsh(item.amount) }}
            </td>
            <td
              class="pr-3 font-semibold"
              :class="says(item).tone"
            >
              {{ says(item).label }}
            </td>
            <td class="pr-3 text-soft">
              {{ item.opened }}
            </td>
            <td class="pr-3">
              <BaseTag :tone="STATUS[item.status].tone">
                {{ STATUS[item.status].label }}
              </BaseTag>
            </td>
            <td class="pr-[19px] text-right">
              <NuxtLink
                :to="`/problem-cases/${item.id}`"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Open ${item.id}`"
              >
                Open
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="item in cases"
        :key="item.id"
        class="flex flex-col rounded-card border border-line p-4 leading-[normal]"
        :class="big(item) ? 'bg-row-highlight' : 'bg-surface'"
      >
        <div class="flex items-start justify-between gap-3">
          <CasesProblem
            :item="item"
            :prefix="item.id"
          />
          <BaseTag :tone="STATUS[item.status].tone">
            {{ STATUS[item.status].label }}
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt class="text-soft">
            Order
          </dt>
          <dd class="text-right text-ink">
            {{ item.order }} · {{ item.shop }}
          </dd>
          <dt class="text-soft">
            Amount
          </dt>
          <dd class="text-right font-bold text-ink">
            {{ formatKsh(item.amount) }}
          </dd>
          <dt class="text-soft">
            Shop says
          </dt>
          <dd
            class="text-right font-semibold"
            :class="says(item).tone"
          >
            {{ says(item).label }}
          </dd>
        </dl>
        <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span class="text-sm text-soft">Opened {{ item.opened.toLowerCase() }}</span>
          <BaseButton
            :to="`/problem-cases/${item.id}`"
            variant="light"
            size="sm"
            :aria-label="`Open ${item.id}`"
          >
            Open
          </BaseButton>
        </div>
      </li>
    </ul>

    <p
      v-if="!cases.length"
      class="rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
    >
      No open cases.
    </p>
  </div>
</template>
