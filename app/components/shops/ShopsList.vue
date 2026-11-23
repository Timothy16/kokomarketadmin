<script setup lang="ts">
import type { AdminShopStatus } from '#shared/types/admin-api'

/** All shops (with a status filter) or the Live tab (status=live). */
const props = defineProps<{ fixedStatus?: AdminShopStatus }>()

const { shops, status, pending, error, refresh, hasNext, hasPrevious, next, previous } = useShopList(props.fixedStatus)
</script>

<template>
  <div>
    <!-- No sideways scroll here: the Status menu would be cut off. Phones wrap the filters instead. -->
    <div class="mt-5 flex flex-wrap items-center gap-3">
      <AdminFilterButton
        label="All types"
        soon
      />
      <AdminFilterButton
        label="All areas"
        soon
      >
        <template #icon>
          <IconMapPin />
        </template>
      </AdminFilterButton>
      <AdminFilterMenu
        v-if="!fixedStatus"
        v-model="status"
        name="Status"
        :options="SHOP_STATUS_OPTIONS"
        class="w-full sm:w-auto"
      />
      <!-- TODO: connect API. No export endpoint yet. -->
      <button
        type="button"
        class="flex h-10 shrink-0 cursor-not-allowed items-center gap-2 rounded-input border border-line bg-surface px-4 text-[15px] font-semibold leading-[normal] text-faint md:ml-auto"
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
      v-else-if="!pending && !shops.length"
      class="mt-4 flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="status"
    >
      <p class="text-body text-soft">
        {{ status ? 'No shops with this status.' : fixedStatus === 'live' ? 'No live shops yet.' : 'No shops yet.' }}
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

    <ShopsTable
      v-else
      class="mt-4"
      :shops="shops"
      :loading="pending"
    />

    <div
      v-if="!error"
      class="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1"
    >
      <p class="flex flex-wrap items-center gap-2 text-[15px] leading-[1.45] text-soft">
        Type, alerts, orders, paid out and joined date:
        <BaseTag tone="warning">
          Coming soon
        </BaseTag>
      </p>
      <AdminPageNav
        label="Shops pages"
        :has-previous="hasPrevious"
        :has-next="hasNext"
        :pending="pending"
        @previous="previous"
        @next="next"
      />
    </div>
  </div>
</template>
