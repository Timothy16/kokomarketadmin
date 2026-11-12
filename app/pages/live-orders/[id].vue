<script setup lang="ts">
definePageMeta({
  adminTitle: () => String(useRoute().params.id ?? ''),
  adminBreadcrumb: { label: 'Live orders', to: '/live-orders' },
  adminSearch: false,
  adminTitleTag: () => {
    const { byId, detailsFor } = useLiveOrders()
    const order = byId(String(useRoute().params.id))
    return order ? detailsFor(order).status : undefined
  },
})

const route = useRoute()
const { byId, detailsFor, callsFor } = useLiveOrders()

const id = computed(() => String(route.params.id))
const order = computed(() => byId(id.value))
const details = computed(() => (order.value ? detailsFor(order.value) : null))
const calls = computed(() => callsFor(id.value))

useSeoMeta({ title: () => `Order ${id.value}` })

const logOpen = ref(false)
const cancelOpen = ref(false)
</script>

<template>
  <div v-if="order && details">
    <!-- Phones: the status tag sits under the title (the top bar has no room). -->
    <BaseTag
      :tone="details.status.tone"
      size="lg"
      class="mb-4 sm:hidden"
    >
      {{ details.status.label }}
    </BaseTag>

    <div class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,610fr)_minmax(0,487fr)]">
      <div class="flex min-w-0 flex-col gap-5">
        <OrdersTimeline :steps="details.timeline" />
        <OrdersCalls
          :calls="calls"
          @log="logOpen = true"
        />
      </div>
      <div class="flex min-w-0 flex-col gap-5">
        <OrdersPeople :details="details" />
        <OrdersMoney :money="details.money" />
        <OrdersStepIn @cancel="cancelOpen = true" />
      </div>
    </div>

    <OrdersLogCall
      v-model:open="logOpen"
      :order="order"
      :details="details"
    />
    <OrdersCancel
      v-model:open="cancelOpen"
      :order="order"
      :details="details"
    />
  </div>

  <section
    v-else
    class="mx-auto mt-6 w-full max-w-[560px] rounded-panel border border-line bg-surface p-6 text-center sm:mt-12 sm:p-8"
  >
    <h2 class="text-h3 text-ink">
      This order isn't live any more
    </h2>
    <p class="mt-2 text-body text-soft">
      It was delivered, cancelled or doesn't exist.
    </p>
    <BaseButton
      class="mt-6"
      variant="light"
      to="/live-orders"
      block
    >
      Back to Live orders
    </BaseButton>
  </section>
</template>
