<script setup lang="ts">
import type { ClosedCase } from '~/composables/useProblemCases'

/** Closed this week: outcome and who closed it. Open shows the case (only some are designed). */
defineProps<{ cases: readonly ClosedCase[], total: number }>()
const TONES = { success: 'text-success', danger: 'text-danger', ink: 'text-ink' } as const
</script>

<template>
  <div>
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Closed cases
        </caption>
        <colgroup>
          <col class="w-[9.6%]">
          <col class="w-[15.7%]">
          <col class="w-[13.8%]">
          <col class="w-[10%]">
          <col class="w-[18.4%]">
          <col class="w-[15.4%]">
          <col class="w-[9.5%]">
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
              Outcome
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Closed by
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
              class="py-2.5 pr-3 font-semibold leading-[1.3]"
              :class="TONES[item.outcomeTone]"
            >
              {{ item.outcome }}
            </td>
            <td class="pr-3 text-soft">
              {{ item.closedBy }}
            </td>
            <td class="pr-3">
              <BaseTag tone="success">
                Closed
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
        class="rounded-card border border-line bg-surface p-4 leading-[normal]"
      >
        <div class="flex items-start justify-between gap-3">
          <CasesProblem
            :item="item"
            :prefix="item.id"
          />
          <BaseTag tone="success">
            Closed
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
            Outcome
          </dt>
          <dd
            class="text-right font-semibold"
            :class="TONES[item.outcomeTone]"
          >
            {{ item.outcome }}
          </dd>
        </dl>
        <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span class="text-sm text-soft">{{ item.closedBy }}</span>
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

    <!-- TODO: connect API. Next page is display only for now. -->
    <div class="mt-4 flex items-center justify-between gap-3">
      <p class="text-sm text-soft">
        Showing {{ cases.length }} of {{ total }} closed this week
      </p>
      <button
        type="button"
        class="flex items-center gap-1 -my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      >
        Next page
        <IconArrowRight :size="16" />
      </button>
    </div>
  </div>
</template>
