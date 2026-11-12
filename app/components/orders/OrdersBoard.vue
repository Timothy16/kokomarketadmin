<script setup lang="ts">
import type { LiveOrder, OrdersTab } from '~/composables/useLiveOrders'

/** Live orders board (everyone): stage tabs, Needs attention, the other orders, tab notes. */
const { orders, tabs } = useLiveOrders()

const tab = ref<OrdersTab>('all')
const inTab = computed(() => orders.value.filter(order => tab.value === 'all' || order.stage === tab.value))
const attention = computed(() => inTab.value.filter(order => order.attention))
const others = computed(() => inTab.value.filter(order => !order.attention))

// Delayed-order pop-up (Call Shop on a not-accepted order).
const delayOpen = ref(false)
const delayed = ref<LiveOrder | null>(null)
function callShop(order: LiveOrder) {
  if (order.stage !== 'new') return // TODO: calling is display-only for other stages
  delayed.value = order
  delayOpen.value = true
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <BaseSegmented
        v-model="tab"
        :options="tabs"
        label="Show orders"
        size="lg"
      />
      <!-- TODO: connect API. Shop and area filters are display-only for now. -->
      <div class="flex gap-3">
        <AdminFilterButton label="All Shops">
          <template #icon>
            <IconStore :size="16" />
          </template>
        </AdminFilterButton>
        <AdminFilterButton label="All areas">
          <template #icon>
            <IconMapPin />
          </template>
        </AdminFilterButton>
      </div>
    </div>

    <OrdersNote
      v-if="tab === 'delivered'"
      class="mt-5"
    >
      If the customer doesn't confirm or report a problem, the order confirms by itself <strong>1 hour after delivery</strong>.
    </OrdersNote>

    <section
      v-if="attention.length"
      class="mt-5 overflow-hidden rounded-card border border-danger-line bg-surface"
      aria-labelledby="attention-heading"
    >
      <h2
        id="attention-heading"
        class="flex h-[43px] items-center gap-2.5 border-b border-danger-line bg-countdown-alert px-4 text-base font-bold leading-[normal] text-danger md:px-[21px]"
      >
        <IconAlertTriangle class="shrink-0 text-danger-solid" />
        Needs attention · {{ attention.length }}
      </h2>
      <div class="hidden xl:block">
        <OrdersBoardTable
          :orders="attention"
          :tab="tab"
          caption="Orders that need attention"
          @call-shop="callShop"
        />
      </div>
      <ul class="grid grid-cols-1 gap-3 p-3 md:grid-cols-2 xl:hidden">
        <OrdersCard
          v-for="order in attention"
          :key="order.id"
          :order="order"
          :tab="tab"
          @call-shop="callShop(order)"
        />
      </ul>
    </section>

    <OrdersNote
      v-if="tab === 'new'"
      class="mt-5"
    >
      Shops have <strong>5 minutes</strong> to accept. At <strong>3 minutes</strong> the order moves up here so someone can call.
    </OrdersNote>

    <section
      v-if="others.length"
      class="mt-5"
      aria-label="Other live orders"
    >
      <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
        <OrdersBoardTable
          :orders="others"
          :tab="tab"
          caption="Live orders"
          head
          @call-shop="callShop"
        />
      </div>
      <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
        <OrdersCard
          v-for="order in others"
          :key="order.id"
          :order="order"
          :tab="tab"
          @call-shop="callShop(order)"
        />
      </ul>
    </section>

    <div
      v-else-if="tab === 'new'"
      class="mt-5 rounded-card border border-dashed border-field bg-surface px-5 py-12 text-center"
    >
      <p class="text-[17px] font-bold leading-[normal] text-ink">
        No other orders are waiting
      </p>
      <p class="mt-2 text-[15px] leading-[1.45] text-soft">
        New orders show here until the shop accepts or declines.
      </p>
    </div>

    <p
      v-else-if="!attention.length"
      class="mt-5 rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
    >
      No orders here right now.
    </p>

    <OrdersDelayed
      v-model:open="delayOpen"
      :order="delayed"
    />
  </div>
</template>
