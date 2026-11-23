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
      <AdminPageNav
        v-if="!error"
        label="Activity log pages"
        :has-previous="hasPrevious"
        :has-next="hasNext"
        :pending="pending"
        @previous="previous"
        @next="next"
      />
    </div>
  </div>
</template>
