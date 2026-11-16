<script setup lang="ts">
import type { LedgerEntry } from '~/composables/usePayouts'

/** Money in and out of a shop's balance, newest first. Desktop table; cards below xl. */
defineProps<{ entries: readonly LedgerEntry[] }>()
</script>

<template>
  <div>
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Ledger
        </caption>
        <colgroup>
          <col class="w-[15%]">
          <col class="w-[11%]">
          <col class="w-[36.4%]">
          <col class="w-[9.4%]">
          <col class="w-[12.7%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[46px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Time
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Type
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              What
            </th>
            <th
              scope="col"
              class="text-right font-bold"
            >
              In
            </th>
            <th
              scope="col"
              class="text-right font-bold"
            >
              Out
            </th>
            <th
              scope="col"
              class="pr-[19px] text-right font-bold"
            >
              Balance
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="entry in entries"
            :key="entry.id"
            class="h-[54px] border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <td class="whitespace-nowrap pl-[19px] pr-3 text-soft">
              {{ entry.time }}
            </td>
            <td class="pr-3">
              <BaseTag :tone="LEDGER_TYPE[entry.type].tone">
                {{ LEDGER_TYPE[entry.type].label }}
              </BaseTag>
            </td>
            <td class="truncate pr-3 text-ink">
              {{ entry.what }}
            </td>
            <td class="whitespace-nowrap text-right font-bold text-success">
              {{ entry.in ? formatKsh(entry.in) : '' }}
            </td>
            <td class="whitespace-nowrap text-right font-bold text-danger">
              {{ entry.out ? formatKsh(entry.out) : '' }}
            </td>
            <td class="whitespace-nowrap pr-[19px] text-right font-bold text-ink">
              {{ formatKsh(entry.balance) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="entry in entries"
        :key="entry.id"
        class="rounded-card border border-line bg-surface p-4 leading-[normal]"
      >
        <div class="flex items-center justify-between gap-3">
          <BaseTag :tone="LEDGER_TYPE[entry.type].tone">
            {{ LEDGER_TYPE[entry.type].label }}
          </BaseTag>
          <span class="text-table text-soft">{{ entry.time }}</span>
        </div>
        <p class="mt-2.5 text-[15px] leading-[1.35] text-ink">
          {{ entry.what }}
        </p>
        <div class="mt-3 flex items-end justify-between gap-3 border-t border-line pt-3 text-sm">
          <span
            class="font-bold"
            :class="entry.in ? 'text-success' : 'text-danger'"
          >
            {{ entry.in ? `In ${formatKsh(entry.in)}` : `Out ${formatKsh(entry.out ?? 0)}` }}
          </span>
          <span class="text-soft">
            Balance <span class="font-bold text-ink">{{ formatKsh(entry.balance) }}</span>
          </span>
        </div>
      </li>
    </ul>
  </div>
</template>
