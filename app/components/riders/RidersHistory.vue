<script setup lang="ts">
/** Ride history: today's numbers and every ride. Filters, Export and Next page are display only. */
</script>

<template>
  <div>
    <!-- TODO: connect API. Filters and Export are display only for now. -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="-mx-4 flex min-w-0 flex-1 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        <AdminFilterButton label="All riders" />
        <AdminFilterButton label="All shops" />
        <AdminFilterButton label="Today">
          <template #icon>
            <IconClock :size="16" />
          </template>
        </AdminFilterButton>
      </div>
      <button
        type="button"
        class="flex h-10 shrink-0 items-center gap-2 rounded-input border border-line bg-surface px-4 text-[15px] font-semibold leading-[normal] text-soft transition-colors hover:bg-g-25 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      >
        <IconDownload :size="16" />
        Export
      </button>
    </div>

    <ul class="mt-4 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <AdminStat
        label="Rides today"
        :value="String(HISTORY_STATS.rides)"
        note="All riders"
      />
      <AdminStat
        label="On time at the shop"
        :value="HISTORY_STATS.onTime"
        :note="`${HISTORY_STATS.late} late`"
      />
      <AdminStat
        label="Average ride"
        :value="HISTORY_STATS.average"
        note="Shop to customer"
      />
      <AdminStat
        label="Problems"
        :value="String(HISTORY_STATS.problems)"
        :note="HISTORY_STATS.problemNote"
        tone="warning"
      />
    </ul>

    <RidersRides
      class="mt-4"
      :rows="HISTORY"
      caption="Rides today"
    />

    <div class="mt-4 flex items-center justify-between gap-3">
      <p class="text-[13px] text-soft md:text-sm">
        Showing {{ HISTORY.length }} of {{ HISTORY_STATS.rides }} rides today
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
