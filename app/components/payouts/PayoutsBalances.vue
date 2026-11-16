<script setup lang="ts">
import type { PayoutTiming } from '~/composables/usePayouts'

/** Shop balances: what each shop is owed, held, paid and what Koko earned. Filters are display only. */
const { balances, shopById, balanceStats } = usePayouts()

const timingTone = (timing: PayoutTiming) => (timing === 'Instant' ? 'success' as const : 'neutral' as const)
const amount = (value: number) => (value ? formatKsh(value) : '—')
</script>

<template>
  <div>
    <!-- TODO: connect API. Filters and Export CSV are display only for now. -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="-mx-4 flex min-w-0 flex-1 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        <AdminFilterButton label="All Shops">
          <template #icon>
            <IconStore :size="16" />
          </template>
        </AdminFilterButton>
        <AdminFilterButton label="All timings" />
        <AdminFilterButton label="All currencies" />
      </div>
      <AdminExport />
    </div>

    <ul class="mt-4 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <AdminStat
        label="Owed to shops now"
        :value="formatKsh(balanceStats.owed)"
        :note="`${balanceStats.owedShops} shops`"
      />
      <AdminStat
        label="Held for complaints"
        :value="formatKsh(balanceStats.held)"
        :note="`${balanceStats.cases} cases`"
        tone="warning"
      />
      <AdminStat
        label="Paid this month"
        :value="formatKsh(balanceStats.paidMonth)"
        note="Since 1 Nov"
      />
      <AdminStat
        label="Koko earned this month"
        :value="formatKsh(balanceStats.kokoEarned)"
        note="Commission + delivery fees"
        tone="brand"
      />
    </ul>

    <!-- Desktop table -->
    <div class="mt-4 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Shop balances
        </caption>
        <colgroup>
          <col class="w-[26.5%]">
          <col class="w-[9.2%]">
          <col class="w-[9.6%]">
          <col class="w-[10%]">
          <col class="w-[10%]">
          <col class="w-[13.6%]">
          <col class="w-[13.3%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[46px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Shop
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Timing
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Currency
            </th>
            <th
              scope="col"
              class="text-right font-bold"
            >
              Owed now
            </th>
            <th
              scope="col"
              class="text-right font-bold"
            >
              Held
            </th>
            <th
              scope="col"
              class="text-right font-bold"
            >
              Paid this month
            </th>
            <th
              scope="col"
              class="pr-5 text-right font-bold"
            >
              Koko earned
            </th>
            <th scope="col">
              <span class="sr-only">Ledger</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in balances"
            :key="row.shopId"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <td class="h-16 py-2.5 pl-[19px] pr-3">
              <PayoutsShop
                :shop="shopById(row.shopId)"
                :sub="shopById(row.shopId).brand"
              />
            </td>
            <td class="pr-3">
              <BaseTag :tone="timingTone(shopById(row.shopId).timing)">
                {{ shopById(row.shopId).timing }}
              </BaseTag>
            </td>
            <td class="pr-3 text-ink">
              {{ row.currency }}
            </td>
            <td class="whitespace-nowrap text-right font-bold text-ink">
              {{ amount(row.owed) }}
            </td>
            <td
              class="whitespace-nowrap text-right font-bold"
              :class="row.held ? 'text-warning' : 'text-warning-solid'"
            >
              {{ amount(row.held) }}
            </td>
            <td class="whitespace-nowrap text-right text-ink">
              {{ formatKsh(row.paidThisMonth) }}
            </td>
            <td class="whitespace-nowrap pr-5 text-right font-bold text-g-700">
              {{ formatKsh(row.kokoEarned) }}
            </td>
            <td class="pr-[19px] text-right">
              <NuxtLink
                :to="`/payouts/${row.shopId}`"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Ledger for ${shopById(row.shopId).name}`"
              >
                Ledger
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per shop -->
    <ul class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="row in balances"
        :key="row.shopId"
        class="rounded-card border border-line bg-surface p-4"
      >
        <div class="flex items-center gap-3">
          <PayoutsShop
            class="flex-1"
            :shop="shopById(row.shopId)"
            :sub="shopById(row.shopId).brand"
          />
          <BaseTag :tone="timingTone(shopById(row.shopId).timing)">
            {{ shopById(row.shopId).timing }}
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm leading-[normal]">
          <dt class="text-soft">
            Owed now
          </dt>
          <dd class="text-right font-bold text-ink">
            {{ amount(row.owed) }}
          </dd>
          <dt class="text-soft">
            Held
          </dt>
          <dd
            class="text-right font-bold"
            :class="row.held ? 'text-warning' : 'text-warning-solid'"
          >
            {{ amount(row.held) }}
          </dd>
          <dt class="text-soft">
            Paid this month
          </dt>
          <dd class="text-right text-ink">
            {{ formatKsh(row.paidThisMonth) }}
          </dd>
          <dt class="text-soft">
            Koko earned
          </dt>
          <dd class="text-right font-bold text-g-700">
            {{ formatKsh(row.kokoEarned) }}
          </dd>
        </dl>
        <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span class="text-sm text-soft">{{ row.currency }}</span>
          <NuxtLink
            :to="`/payouts/${row.shopId}`"
            class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :aria-label="`Ledger for ${shopById(row.shopId).name}`"
          >
            Ledger
          </NuxtLink>
        </div>
      </li>
    </ul>
  </div>
</template>
