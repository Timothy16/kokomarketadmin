<script setup lang="ts">
/** All payments: totals per method today, filters and the payments table. Filters and Export are display only. */
const { payments } = usePayments()
</script>

<template>
  <div>
    <ul class="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
      <li
        v-for="total in METHOD_TOTALS"
        :key="total.method"
        class="min-w-0 rounded-card border border-line bg-surface px-3.5 py-3.5 leading-[normal]"
      >
        <p class="flex items-center gap-2 text-[15px] text-ink">
          <PaymentsMethod
            :method="total.method"
            size="sm"
          />
          {{ total.label }}
        </p>
        <p class="mt-2.5 truncate text-xl font-extrabold tracking-[-0.03em] text-ink">
          {{ total.value }}
        </p>
        <p
          class="mt-2 text-sm"
          :class="total.alert ? 'font-semibold text-danger' : 'text-soft'"
        >
          {{ total.note }}
        </p>
      </li>
    </ul>

    <!-- TODO: connect API. Filters and Export CSV are display only for now. -->
    <div class="mt-5 flex flex-wrap items-center gap-3">
      <div class="-mx-4 flex min-w-0 flex-1 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        <AdminFilterButton label="Today">
          <template #icon>
            <IconCalendar :size="16" />
          </template>
        </AdminFilterButton>
        <AdminFilterButton label="All methods" />
        <AdminFilterButton label="All statuses" />
      </div>
      <AdminExport />
    </div>

    <PaymentsTable
      class="mt-5"
      :rows="payments"
      caption="All payments today"
    />
  </div>
</template>
