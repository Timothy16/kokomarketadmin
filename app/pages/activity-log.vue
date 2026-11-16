<script setup lang="ts">
definePageMeta({ adminTitle: 'Activity log' })
useSeoMeta({ title: 'Activity log' })

const { entries } = useActivityLog()
</script>

<template>
  <div>
    <!-- TODO: connect API. Filters, export and paging are display-only for now. -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="-mx-4 flex min-w-0 flex-1 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        <AdminFilterButton label="Today">
          <template #icon>
            <IconCalendar />
          </template>
        </AdminFilterButton>
        <AdminFilterButton label="All admins">
          <template #icon>
            <IconUsers :size="16" />
          </template>
        </AdminFilterButton>
        <AdminFilterButton label="All modules">
          <template #icon>
            <IconGrid :size="16" />
          </template>
        </AdminFilterButton>
      </div>
      <button
        type="button"
        class="flex h-10 shrink-0 items-center gap-2 rounded-input border border-line bg-surface px-4 text-[15px] font-semibold leading-[normal] text-soft transition-colors hover:bg-g-25 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      >
        <IconDownload />
        Export CSV
      </button>
    </div>

    <ActivityTable
      class="mt-4"
      :entries="entries"
    />

    <div class="mt-4 flex items-center justify-between gap-3">
      <p class="text-[15px] leading-[normal] text-soft">
        Logs can't be edited or deleted.
      </p>
      <button
        type="button"
        class="-my-2 -mr-1 flex items-center gap-1 rounded-sm px-1 py-2.5 text-[15px] sm:my-0 sm:py-1 font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      >
        Next page
        <IconArrowRight :size="16" />
      </button>
    </div>
  </div>
</template>
