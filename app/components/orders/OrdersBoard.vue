<script setup lang="ts">
import type { OrdersTab } from '~/composables/useLiveOrders'

/** Live orders for Super admin / Operations Managers (Live orders 2): stage tabs, Needs attention, all orders. */
const { orders, tabs } = useLiveOrders()

const tab = ref<OrdersTab>('all')
const inTab = computed(() => orders.value.filter(order => tab.value === 'all' || order.stage === tab.value))
const attention = computed(() => inTab.value.filter(order => order.attention))
const others = computed(() => inTab.value.filter(order => !order.attention))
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
      <!-- TODO: connect API. Vendor and area filters are display-only for now. -->
      <div class="flex gap-3">
        <AdminFilterButton label="All vendors">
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
          caption="Orders that need attention"
        />
      </div>
      <ul class="grid grid-cols-1 gap-3 p-3 md:grid-cols-2 xl:hidden">
        <OrdersCard
          v-for="order in attention"
          :key="order.id"
          :order="order"
          :actions="boardActions(order)"
          board
        />
      </ul>
    </section>

    <section
      v-if="others.length"
      class="mt-5"
      aria-label="Other live orders"
    >
      <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
        <OrdersBoardTable
          :orders="others"
          caption="Live orders"
          head
        />
      </div>
      <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
        <OrdersCard
          v-for="order in others"
          :key="order.id"
          :order="order"
          :actions="boardActions(order)"
          board
        />
      </ul>
    </section>

    <p
      v-if="!inTab.length"
      class="mt-5 rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
    >
      No orders here right now.
    </p>
  </div>
</template>
