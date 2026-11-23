<script setup lang="ts">
definePageMeta({ adminTitle: 'Activity log' })
useSeoMeta({ title: 'Activity log' })

const {
  entries,
  pending,
  error,
  refresh,
  filters,
  filtered,
  clearFilters,
  hasNext,
  hasPrevious,
  next,
  previous,
  adminOptions,
  moduleOptions,
  actionOptions,
} = useActivityLog()

const pageLink = 'flex items-center gap-1 rounded-sm px-1 py-2.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-progress disabled:opacity-60 sm:py-1'
</script>

<template>
  <div>
    <!-- Phones: 2 filters per row, each menu as wide as its button (so it stays on screen). -->
    <div class="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
      <AdminFilterMenu
        v-model="filters.range"
        name="Date"
        :options="ACTIVITY_RANGES"
      >
        <template #icon>
          <IconCalendar />
        </template>
      </AdminFilterMenu>
      <AdminFilterMenu
        v-model="filters.actorId"
        name="Admin"
        :options="adminOptions"
      >
        <template #icon>
          <IconUsers :size="16" />
        </template>
      </AdminFilterMenu>
      <AdminFilterMenu
        v-model="filters.module"
        name="Module"
        :options="moduleOptions"
      >
        <template #icon>
          <IconGrid :size="16" />
        </template>
      </AdminFilterMenu>
      <AdminFilterMenu
        v-model="filters.action"
        name="Action"
        :options="actionOptions"
      >
        <template #icon>
          <IconSliders :size="16" />
        </template>
      </AdminFilterMenu>

      <!-- TODO: connect API. No export endpoint yet. -->
      <button
        type="button"
        class="col-span-2 flex h-10 shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-input border border-line bg-surface px-4 text-[15px] font-semibold leading-[normal] text-faint md:ml-auto"
        disabled
      >
        <IconDownload />
        Export CSV
        <BaseTag tone="warning">
          Coming soon
        </BaseTag>
      </button>
    </div>

    <div
      v-if="error"
      class="mt-4 flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-body text-soft">
        {{ apiErrorMessage(error) }}
      </p>
      <BaseButton
        variant="secondary"
        size="md"
        :loading="pending"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </div>

    <div
      v-else-if="!pending && !entries.length"
      class="mt-4 flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="status"
    >
      <p class="text-body text-soft">
        {{ filtered ? 'No activity for these filters.' : 'No activity yet.' }}
      </p>
      <BaseButton
        v-if="filtered"
        variant="secondary"
        size="md"
        @click="clearFilters"
      >
        Clear filters
      </BaseButton>
    </div>

    <ActivityTable
      v-else
      class="mt-4"
      :entries="entries"
      :loading="pending"
    />

    <div class="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <p class="text-[15px] leading-[normal] text-soft">
        Logs can't be edited or deleted.
      </p>
      <nav
        v-if="!error && (hasPrevious || hasNext)"
        class="-my-2 -mr-1 flex items-center gap-4 sm:my-0"
        aria-label="Activity log pages"
      >
        <button
          v-if="hasPrevious"
          type="button"
          :class="pageLink"
          :disabled="pending"
          @click="previous"
        >
          <IconArrowRight
            :size="16"
            class="rotate-180"
          />
          Previous page
        </button>
        <button
          v-if="hasNext"
          type="button"
          :class="pageLink"
          :disabled="pending"
          @click="next"
        >
          Next page
          <IconArrowRight :size="16" />
        </button>
      </nav>
    </div>
  </div>
</template>
