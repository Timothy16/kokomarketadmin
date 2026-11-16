<script setup lang="ts">
/** Market wallet credits: refunds into customers' market wallets. View and Next page are display only. */
const { credits, creditCounts } = usePayments()
</script>

<template>
  <div>
    <ul class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <AdminStat
        label="Refunded today"
        :value="CREDIT_STATS.refundedToday"
        :note="`${CREDIT_STATS.refundsToday} refunds`"
      />
      <AdminStat
        label="Waiting for approval"
        :value="String(creditCounts.waiting)"
        :note="CREDIT_STATS.waitingAmount"
        tone="warning"
      />
      <AdminStat
        label="Processing"
        :value="String(creditCounts.processing)"
        note="USDT and card"
      />
      <AdminStat
        label="Failed"
        :value="String(creditCounts.failed)"
        note="Retry needed"
        tone="danger"
        alert
      />
    </ul>

    <!-- Desktop table -->
    <div class="mt-4 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Market wallet credits
        </caption>
        <colgroup>
          <col class="w-[10%]">
          <col class="w-[10%]">
          <col class="w-[19%]">
          <col class="w-[10.7%]">
          <col class="w-[16.9%]">
          <col class="w-[13.6%]">
          <col class="w-[12%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Refund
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
              Why
            </th>
            <th
              scope="col"
              class="pr-3 text-right font-bold"
            >
              Amount
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Goes to
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Status
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              By
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="credit in credits"
            :key="credit.id"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
            :class="credit.status === 'failed' ? 'bg-row-problem' : ''"
          >
            <th
              scope="row"
              class="h-[61px] pl-[19px] pr-3 font-bold text-ink"
            >
              {{ credit.id }}
            </th>
            <td class="pr-3 text-ink">
              {{ credit.order }}
            </td>
            <td class="py-2.5 pr-3">
              <span class="block truncate text-ink">{{ credit.why }}</span>
              <span class="mt-0.5 block text-table text-soft">{{ credit.whyNote }}</span>
            </td>
            <td class="whitespace-nowrap pr-3 text-right font-bold text-ink">
              {{ credit.amount }}
            </td>
            <td class="truncate pr-3 text-ink">
              {{ credit.goesTo }}
            </td>
            <td class="pr-3">
              <BaseTag :tone="CREDIT_STATUS[credit.status].tone">
                {{ CREDIT_STATUS[credit.status].label }}
              </BaseTag>
            </td>
            <td class="pr-3 text-soft">
              {{ credit.by }}
            </td>
            <td class="pr-[19px] text-right">
              <button
                type="button"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`View ${credit.id}`"
              >
                View
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per credit -->
    <ul class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="credit in credits"
        :key="credit.id"
        class="rounded-card border p-4 leading-[normal]"
        :class="credit.status === 'failed' ? 'border-danger-line bg-row-problem' : 'border-line bg-surface'"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-[15px] font-bold text-ink">
              {{ credit.id }} · {{ credit.order }}
            </h3>
            <p class="mt-1 text-table text-soft">
              {{ credit.why }} · {{ credit.whyNote }}
            </p>
          </div>
          <BaseTag :tone="CREDIT_STATUS[credit.status].tone">
            {{ CREDIT_STATUS[credit.status].label }}
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt class="text-soft">
            Amount
          </dt>
          <dd class="text-right font-bold text-ink">
            {{ credit.amount }}
          </dd>
          <dt class="text-soft">
            Goes to
          </dt>
          <dd class="text-right text-ink">
            {{ credit.goesTo }}
          </dd>
          <dt class="text-soft">
            By
          </dt>
          <dd class="text-right text-ink">
            {{ credit.by }}
          </dd>
        </dl>
        <div class="mt-3 border-t border-line pt-3">
          <BaseButton
            variant="light"
            size="sm"
            :aria-label="`View ${credit.id}`"
          >
            View
          </BaseButton>
        </div>
      </li>
    </ul>

    <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p class="flex flex-wrap items-center gap-x-1.5 text-sm leading-[1.5] text-soft">
        Requested <IconArrowRight :size="13" /> Approved <IconArrowRight :size="13" /> Processing <IconArrowRight :size="13" /> Completed. Failed refunds stay here until retried.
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
