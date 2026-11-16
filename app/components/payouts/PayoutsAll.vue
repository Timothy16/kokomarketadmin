<script setup lang="ts">
/** All payouts: instant and daily-run payouts with their status. Filters, export and View are display only. */
const { payouts, shopById, allStats } = usePayouts()
</script>

<template>
  <div>
    <!-- TODO: connect API. Filters, Export CSV, View and Next page are display only for now. -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="-mx-4 flex min-w-0 flex-1 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        <AdminFilterButton label="All shops">
          <template #icon>
            <IconStore :size="16" />
          </template>
        </AdminFilterButton>
        <AdminFilterButton label="All timings" />
        <AdminFilterButton label="KES" />
        <AdminFilterButton label="Today">
          <template #icon>
            <IconCalendar :size="16" />
          </template>
        </AdminFilterButton>
      </div>
      <AdminExport />
    </div>

    <ul class="mt-4 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <AdminStat
        label="Paid today"
        :value="formatKsh(allStats.paidToday)"
        :note="`${allStats.instantToday} instant payouts`"
      />
      <AdminStat
        label="Going out at 6 PM"
        :value="formatKsh(allStats.goingOut)"
        :note="`${allStats.dueShops} shops · waiting for approval`"
      />
      <AdminStat
        label="Not gone through"
        :value="formatKsh(allStats.notThrough)"
        :note="`${allStats.retrying} retrying`"
        tone="warning"
      />
      <AdminStat
        label="Paid this month"
        :value="formatKsh(allStats.paidMonth)"
        note="Since 1 Nov"
      />
    </ul>

    <!-- Desktop table -->
    <div class="mt-4 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          All payouts
        </caption>
        <colgroup>
          <col class="w-[11.2%]">
          <col class="w-[14.4%]">
          <col class="w-[16.2%]">
          <col class="w-[16.2%]">
          <col class="w-[14%]">
          <col class="w-[10.2%]">
          <col class="w-[10%]">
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
              Time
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
              Type
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              To
            </th>
            <th
              scope="col"
              class="text-right font-bold"
            >
              Amount
            </th>
            <th
              scope="col"
              class="pl-3 font-bold"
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
            v-for="payout in payouts"
            :key="payout.id"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <th
              scope="row"
              class="h-[62px] pl-[19px] pr-3 font-bold text-ink"
            >
              {{ payout.id }}
            </th>
            <td class="pr-3 text-soft">
              {{ payout.time }}
            </td>
            <td class="truncate pr-3 font-bold text-ink">
              {{ shopById(payout.shopId).name }}
            </td>
            <td class="py-2.5 pr-3 text-ink">
              {{ payout.type }}
              <span class="mt-0.5 block text-table text-soft">{{ payout.detail }}</span>
            </td>
            <td class="pr-3">
              <PayoutsTo :to="shopById(payout.shopId).to" />
            </td>
            <td class="whitespace-nowrap text-right font-bold text-ink">
              {{ formatKsh(payout.amount) }}
            </td>
            <td class="pl-3">
              <BaseTag :tone="PAYOUT_STATUS[payout.status].tone">
                {{ PAYOUT_STATUS[payout.status].label }}
              </BaseTag>
            </td>
            <td class="pr-[19px] text-right">
              <button
                type="button"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`View ${payout.id}`"
              >
                View
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per payout -->
    <ul class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="payout in payouts"
        :key="payout.id"
        class="rounded-card border border-line bg-surface p-4 leading-[normal]"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-[15px] font-bold text-ink">
              {{ payout.id }} · {{ shopById(payout.shopId).name }}
            </h3>
            <p class="mt-1 text-table text-soft">
              {{ payout.time }}
            </p>
          </div>
          <BaseTag :tone="PAYOUT_STATUS[payout.status].tone">
            {{ PAYOUT_STATUS[payout.status].label }}
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt class="text-soft">
            Type
          </dt>
          <dd class="text-right text-ink">
            {{ payout.type }} · {{ payout.detail }}
          </dd>
          <dt class="text-soft">
            To
          </dt>
          <dd class="flex justify-end">
            <PayoutsTo :to="shopById(payout.shopId).to" />
          </dd>
          <dt class="text-soft">
            Amount
          </dt>
          <dd class="text-right font-bold text-ink">
            {{ formatKsh(payout.amount) }}
          </dd>
        </dl>
        <div class="mt-3 border-t border-line pt-3">
          <BaseButton
            variant="light"
            size="sm"
            :aria-label="`View ${payout.id}`"
          >
            View
          </BaseButton>
        </div>
      </li>
    </ul>

    <div class="mt-4 flex items-center justify-between gap-3">
      <p class="text-[13px] text-soft">
        Showing {{ payouts.length }} of {{ allStats.total }} payouts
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
