<script setup lang="ts">
import type { LiveOrdersTab } from '#shared/types/admin-api'

/**
 * Live Orders board: stage tabs, Shop and Area filters, Needs attention, the orders of the tab, Load more.
 * Data comes from the shared feed (useLiveOrders), refreshed every 30 seconds by the admin layout.
 */
const { data, error, loading, loadingMore, filters, setFilters, refresh, loadMore, canRead } = useLiveOrders()
const { now } = useLiveClock()

const tab = computed({
  get: () => filters.value.tab,
  set: (value: LiveOrdersTab) => setFilters({ tab: value }),
})
const shop = computed({
  get: () => filters.value.shopId,
  set: (value: string) => setFilters({ shopId: value }),
})
const area = computed({
  get: () => filters.value.area,
  set: (value: string) => setFilters({ area: value }),
})

const tabs = computed(() => LIVE_TABS.map(option => ({
  ...option,
  count: data.value?.tabCounts[option.value],
  alert: option.value === 'not_accepted',
})))
const shopOptions = computed(() => [
  { value: '', label: 'All Shops' },
  ...(data.value?.filterOptions.shops ?? []).map(item => ({ value: item.id, label: item.name })),
])
const areaOptions = computed(() => [
  { value: '', label: 'All areas' },
  ...(data.value?.filterOptions.areas ?? []).map(item => ({ value: item.key, label: item.label })),
])

const orders = computed(() => data.value?.orders ?? [])
const alerts = computed(() => data.value?.needsAttention.alerts ?? [])
const late = computed(() => new Set(alerts.value.map(alert => alert.orderId)))

/** Minutes between two times on the first row that has both (the rules come from Marketplace Rules). */
function windowMinutes(pick: (row: (typeof orders.value)[number]) => string | null) {
  const row = orders.value.find(item => pick(item))
  if (!row) return 0
  return Math.round((Date.parse(pick(row)!) - Date.parse(row.stageEnteredAt)) / 60_000)
}
const acceptMinutes = computed(() => windowMinutes(row => row.acceptBy))
const confirmMinutes = computed(() => windowMinutes(row => row.autoConfirmAt))
const minutesText = (minutes: number) => (minutes % 60 === 0 && minutes >= 60
  ? `${minutes / 60} hour${minutes === 60 ? '' : 's'}`
  : `${minutes} minute${minutes === 1 ? '' : 's'}`)

/** First load failed (nothing to show). A failed refresh keeps the rows and shows a small note. */
const failed = computed(() => !loading.value && !data.value && !!error.value)
const stale = computed(() => !!data.value && !!error.value)
</script>

<template>
  <section
    v-if="!canRead"
    class="rounded-card border border-line bg-surface px-5 py-10 text-center"
  >
    <p class="text-[17px] font-bold leading-[normal] text-ink">
      You can't see live orders
    </p>
    <p class="mt-2 text-[15px] leading-[1.45] text-soft">
      Ask a Super admin to give you the "View orders" permission.
    </p>
  </section>
  <div v-else>
    <div class="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <BaseSegmented
        v-model="tab"
        :options="tabs"
        label="Show orders"
        size="lg"
      />
      <div class="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:flex">
        <AdminFilterMenu
          v-model="shop"
          name="Shop"
          :options="shopOptions"
        >
          <template #icon>
            <IconStore :size="16" />
          </template>
        </AdminFilterMenu>
        <AdminFilterMenu
          v-model="area"
          name="Area"
          :options="areaOptions"
        >
          <template #icon>
            <IconMapPin />
          </template>
        </AdminFilterMenu>
      </div>
    </div>

    <p
      v-if="stale"
      class="mt-4 flex items-center gap-2 text-sm leading-[1.4] text-warning"
      role="status"
    >
      <IconAlertTriangle
        :size="16"
        class="shrink-0"
      />
      Couldn't refresh just now. Showing the last update; trying again in 30 seconds.
    </p>

    <!-- Loading: skeleton shaped like the rows -->
    <div
      v-if="loading"
      class="mt-5"
    >
      <p
        class="sr-only"
        role="status"
      >
        Loading live orders…
      </p>
      <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
        <div class="h-[46px] border-b border-line bg-table-head" />
        <div
          v-for="index in 6"
          :key="index"
          class="flex h-[62px] items-center gap-6 border-b border-line px-[21px] last:border-0"
        >
          <BaseSkeleton class="h-4 w-16" />
          <div class="flex w-[16%] flex-col gap-2">
            <BaseSkeleton class="h-4 w-full" />
            <BaseSkeleton class="h-3 w-2/3" />
          </div>
          <div class="flex w-[14%] flex-col gap-2">
            <BaseSkeleton class="h-4 w-full" />
            <BaseSkeleton class="h-3 w-1/2" />
          </div>
          <BaseSkeleton class="h-[22px] w-20 rounded-badge" />
          <BaseSkeleton class="h-4 w-24" />
          <BaseSkeleton class="ml-auto h-[34px] w-[72px] rounded-row" />
        </div>
      </div>
      <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
        <li
          v-for="index in 4"
          :key="index"
          class="rounded-card border border-line bg-surface p-4"
        >
          <div class="flex justify-between">
            <BaseSkeleton class="h-4 w-16" />
            <BaseSkeleton class="h-[22px] w-20 rounded-badge" />
          </div>
          <div class="mt-4 grid grid-cols-2 gap-3">
            <BaseSkeleton class="h-4 w-full" />
            <BaseSkeleton class="h-4 w-3/4" />
          </div>
          <div class="mt-4 flex justify-between border-t border-line pt-3">
            <BaseSkeleton class="h-4 w-20" />
            <BaseSkeleton class="h-[34px] w-[72px] rounded-row" />
          </div>
        </li>
      </ul>
    </div>

    <section
      v-else-if="failed"
      class="mt-5 rounded-card border border-line bg-surface px-5 py-10 text-center"
    >
      <p class="text-[17px] font-bold leading-[normal] text-ink">
        We couldn't load live orders
      </p>
      <p class="mt-2 text-[15px] leading-[1.45] text-soft">
        {{ liveOrderError(error) }}
      </p>
      <BaseButton
        variant="light"
        size="md"
        class="mt-5"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </section>

    <template v-else>
      <OrdersNote
        v-if="tab === 'awaiting_confirm'"
        class="mt-5"
      >
        <template v-if="confirmMinutes > 0">
          If the customer doesn't confirm or report a problem, the order confirms by itself <strong>{{ minutesText(confirmMinutes) }} after delivery</strong>.
        </template>
        <template v-else>
          If the customer doesn't confirm or report a problem, the order confirms by itself.
        </template>
      </OrdersNote>

      <OrdersAttention
        v-if="alerts.length"
        class="mt-5"
        :alerts="alerts"
        :count="data?.needsAttention.orderCount ?? alerts.length"
        :now="now"
      />

      <OrdersNote
        v-if="tab === 'not_accepted'"
        class="mt-5"
      >
        <template v-if="acceptMinutes > 0">
          Shops have <strong>{{ minutesText(acceptMinutes) }}</strong> to accept.
        </template>
        If a shop is slow, the order moves up to Needs attention so someone can call.
      </OrdersNote>

      <section
        v-if="orders.length"
        class="mt-5"
        aria-label="Live orders"
      >
        <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
          <OrdersBoardTable
            :orders="orders"
            :tab="tab"
            :now="now"
            :late="late"
          />
        </div>
        <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
          <OrdersCard
            v-for="order in orders"
            :key="order.id"
            :order="order"
            :tab="tab"
            :now="now"
            :late="late.has(order.id)"
          />
        </ul>
        <div
          v-if="data?.nextCursor"
          class="mt-5 flex justify-center"
        >
          <BaseButton
            variant="secondary"
            size="md"
            class="w-full sm:w-auto sm:px-8"
            :loading="loadingMore"
            @click="loadMore"
          >
            Load more
          </BaseButton>
        </div>
      </section>

      <div
        v-else
        class="mt-5 rounded-card border border-dashed border-field bg-surface px-5 py-12 text-center"
      >
        <p class="text-[17px] font-bold leading-[normal] text-ink">
          {{ filters.shopId || filters.area ? 'No orders match these filters' : 'No orders here right now' }}
        </p>
        <p class="mt-2 text-[15px] leading-[1.45] text-soft">
          {{ filters.shopId || filters.area ? 'Try All Shops or All areas.' : 'New orders show up here by themselves.' }}
        </p>
      </div>
    </template>
  </div>
</template>
