<script setup lang="ts">
const { periods } = useOverview()
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="periods-heading"
  >
    <div class="flex items-baseline justify-between gap-3">
      <h2
        id="periods-heading"
        class="text-[17px] font-bold leading-[normal] text-ink"
      >
        By period
      </h2>
      <span class="text-[15px] leading-[normal] text-soft">Nairobi time</span>
    </div>

    <div class="relative mt-4 overflow-x-auto rounded-card border border-line">
      <table class="w-full min-w-[520px] text-left">
        <caption class="sr-only">
          Orders and money by period
        </caption>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[29px] font-bold"
            >
              Period
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Orders
            </th>
            <th
              scope="col"
              class="w-[100px] font-bold"
            >
              Customers paid
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Commission
            </th>
            <th
              scope="col"
              class="pr-4 font-bold"
            >
              Delivery fees
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="period in periods"
            :key="period.label"
            class="h-[52px] border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <th
              scope="row"
              class="pl-[29px] font-bold text-ink"
            >
              {{ period.label }}
            </th>
            <td class="text-ink">
              {{ period.orders }}
            </td>
            <td class="text-ink">
              {{ period.paid }}
            </td>
            <td class="font-bold text-g-700">
              {{ period.commission }}
            </td>
            <td class="pr-4 font-bold text-g-700">
              {{ period.delivery }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="mt-4 flex items-start gap-2.5 text-[15px] leading-[1.45] text-soft">
      <IconInfo
        :size="16"
        class="mt-0.5 shrink-0"
      />
      Rider salaries, bikes and fuel aren't taken off here. Refunds are taken off as they happen.
    </p>
  </section>
</template>
