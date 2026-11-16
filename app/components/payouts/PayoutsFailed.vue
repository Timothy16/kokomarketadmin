<script setup lang="ts">
import type { FailedRow } from '~/composables/usePayouts'

/**
 * Failed payouts and what went wrong. "Retry now" sends it again; "Send to Equity" and
 * "Call shop" are display only for now.
 */
const { failed, shopById, retry } = usePayouts()
const { show: toast } = useToast()
const retrying = ref<string | null>(null)

async function retryNow(row: FailedRow) {
  retrying.value = row.id
  try {
    await retry(row.id)
    toast(`${row.id} sent again to ${shopById(row.shopId).to.label}.`)
  }
  finally {
    retrying.value = null
  }
}

const action = 'whitespace-nowrap px-3.5'
</script>

<template>
  <div>
    <!-- Desktop table -->
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Failed payouts
        </caption>
        <colgroup>
          <col class="w-[12.5%]">
          <col class="w-[14.5%]">
          <col class="w-[16.5%]">
          <col class="w-[12.5%]">
          <col class="w-[9%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[46px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Payout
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
              What went wrong
            </th>
            <th
              scope="col"
              class="pl-3 font-bold"
            >
              To
            </th>
            <th
              scope="col"
              class="text-right font-bold"
            >
              Amount
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in failed"
            :key="row.id"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <th
              scope="row"
              class="py-4 pl-[19px] pr-3 align-middle font-normal"
            >
              <span class="block font-bold text-ink">{{ row.id }}</span>
              <span class="mt-1 block text-table text-soft">{{ row.time }}</span>
            </th>
            <td class="py-4 pr-2">
              <span class="block font-bold text-ink">{{ shopById(row.shopId).name }}</span>
              <span class="mt-1 block text-table leading-[1.35] text-soft">{{ row.detail }}</span>
            </td>
            <td class="py-4 pr-3">
              <span class="block font-bold leading-[1.35] text-danger">{{ row.problem }}</span>
              <span class="mt-1 block text-table leading-[1.35] text-soft">{{ row.note }}</span>
            </td>
            <td class="pl-3 pr-3">
              <PayoutsTo :to="shopById(row.shopId).to" />
            </td>
            <td class="whitespace-nowrap text-right font-bold text-ink">
              {{ formatKsh(row.amount) }}
            </td>
            <td class="py-4 pl-4 pr-[19px]">
              <PayoutsFailedActions
                :row="row"
                :busy="retrying === row.id"
                :button-class="action"
                class="justify-end xl:flex-nowrap"
                @retry="retryNow(row)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per payout -->
    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="row in failed"
        :key="row.id"
        class="flex flex-col rounded-card border border-line bg-surface p-4 leading-[normal]"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-[15px] font-bold text-ink">
              {{ row.id }} · {{ shopById(row.shopId).name }}
            </h3>
            <p class="mt-1 text-table text-soft">
              {{ row.time }} · {{ row.detail }}
            </p>
          </div>
          <p class="shrink-0 text-[15px] font-bold text-ink">
            {{ formatKsh(row.amount) }}
          </p>
        </div>
        <div class="mt-3 rounded-input bg-row-problem px-3 py-2.5">
          <p class="text-sm font-bold text-danger">
            {{ row.problem }}
          </p>
          <p class="mt-1 text-table leading-[1.35] text-soft">
            {{ row.note }}
          </p>
        </div>
        <div class="mt-3">
          <PayoutsTo :to="shopById(row.shopId).to" />
        </div>
        <PayoutsFailedActions
          :row="row"
          :busy="retrying === row.id"
          :button-class="`${action} flex-1`"
          class="mt-3 border-t border-line pt-3"
          @retry="retryNow(row)"
        />
      </li>
    </ul>

    <p class="mt-4 flex items-start gap-2.5 text-sm leading-[1.5] text-soft md:text-[15px]">
      <IconInfo
        :size="16"
        class="mt-0.5 shrink-0"
      />
      A failed payout is retried by itself when the cause is on the bank or M-Pesa side. If the shop's details are wrong, the shop is told to fix them and the payout joins the next run.
    </p>
  </div>
</template>
