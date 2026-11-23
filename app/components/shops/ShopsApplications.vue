<script setup lang="ts">
/** Applications tab: GET /admin/shop-applications, filtered by status (pending / approved / rejected). */
const { applications, status, pending, error, refresh, hasNext, hasPrevious, next, previous } = useShopApplications()

const SKELETON_CARDS = 6
</script>

<template>
  <div>
    <div class="mt-5 grid grid-cols-1 sm:flex">
      <AdminFilterMenu
        v-model="status"
        name="Status"
        :options="APPLICATION_STATUS_OPTIONS"
      />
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

    <template v-else-if="pending">
      <ul class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <li
          v-for="card in SKELETON_CARDS"
          :key="card"
          class="rounded-card border border-line bg-surface p-[18px]"
        >
          <div class="flex items-center gap-3.5">
            <BaseSkeleton
              circle
              class="size-[42px] shrink-0"
            />
            <div class="flex-1">
              <BaseSkeleton class="h-4 w-2/3" />
              <BaseSkeleton class="mt-2 h-3 w-1/2" />
            </div>
          </div>
          <div
            v-for="row in 3"
            :key="row"
            class="flex justify-between border-b border-line py-3"
          >
            <BaseSkeleton class="h-4 w-16" />
            <BaseSkeleton class="h-4 w-24" />
          </div>
          <div class="flex items-center justify-between pt-4">
            <BaseSkeleton class="h-[22px] w-20 rounded-badge" />
            <BaseSkeleton class="h-[42px] w-24 rounded-input" />
          </div>
        </li>
      </ul>
      <p
        class="sr-only"
        role="status"
      >
        Loading applications…
      </p>
    </template>

    <div
      v-else-if="!applications.length"
      class="mt-4 flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="status"
    >
      <p class="text-body text-soft">
        {{ status ? 'No applications with this status.' : 'No applications yet.' }}
      </p>
      <BaseButton
        v-if="status"
        variant="secondary"
        size="md"
        @click="status = ''"
      >
        Show all statuses
      </BaseButton>
    </div>

    <div
      v-else
      class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      <ShopsApplicationCard
        v-for="application in applications"
        :key="application.id"
        :application="application"
      />
    </div>

    <div class="mt-4 flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
      <p class="flex items-start gap-2.5 text-[15px] leading-[1.45] text-soft">
        <IconInfo
          :size="16"
          class="mt-0.5 shrink-0"
        />
        Approving a store sends the Shop their set-up checklist. The store goes live only after the Shop finishes it.
      </p>
      <AdminPageNav
        v-if="!error"
        label="Applications pages"
        :has-previous="hasPrevious"
        :has-next="hasNext"
        :pending="pending"
        @previous="previous"
        @next="next"
      />
    </div>
  </div>
</template>
