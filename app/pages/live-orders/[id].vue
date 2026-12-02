<script setup lang="ts">
import type { LiveOrderDetail, LiveOrderRow } from '#shared/types/admin-api'

type OrderPage = { detail: LiveOrderDetail, row: LiveOrderRow | null } | null
/** The loaded order, for the top bar (read from the data cache, not page setup: see CLAUDE.md). */
const cached = () => useNuxtData<OrderPage>(liveOrderKey(String(useRoute().params.id ?? ''))).data.value

definePageMeta({
  adminTitle: () => cached()?.detail.code ?? 'Order',
  adminBreadcrumb: { label: 'Live orders', to: '/live-orders' },
  adminSearch: false,
  adminTitleTag: () => {
    const order = cached()
    return order ? statusTag(order.detail.stage, order.row, useLiveClock().now.value) : undefined
  },
})

const route = useRoute()
const id = computed(() => String(route.params.id))
const { data, pending, error, refresh, notFound, canLogCalls, logCall } = useLiveOrder(id)
const { now } = useLiveClock()
const { markOpened } = useLiveOrders()

const detail = computed(() => data.value?.detail ?? null)
const row = computed(() => data.value?.row ?? null)
useSeoMeta({ title: () => (detail.value ? `Order ${detail.value.code}` : 'Order') })

const steps = computed(() => (detail.value ? timelineSteps(detail.value, row.value, now.value) : []))
const day = computed(() => {
  const placed = detail.value?.timeline.find(event => event.type === 'placed')?.at
  if (!placed || !now.value) return 'Today'
  const time = clockTime(placed, now.value)
  return time.includes(',') ? time.split(',')[0]! : 'Today'
})
const tag = computed(() => (detail.value ? statusTag(detail.value.stage, row.value, now.value) : null))

const logOpen = ref(false)
const delayOpen = ref(false)
/** The delayed-order pop-up opens by itself once per order, when it is Not accepted. */
const delayShownFor = ref('')
watch(detail, (value) => {
  if (!value) return
  markOpened(value.id)
  if (value.stage === 'not_accepted' && delayShownFor.value !== value.id) {
    delayShownFor.value = value.id
    delayOpen.value = true
  }
  if (value.stage !== 'not_accepted') delayOpen.value = false
}, { immediate: true })
</script>

<template>
  <div
    v-if="!detail && (pending || (!error && !notFound))"
    class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,610fr)_minmax(0,487fr)]"
  >
    <!-- First load: skeleton shaped like the two columns -->
    <p
      class="sr-only"
      role="status"
    >
      Loading the order…
    </p>
    <div class="flex min-w-0 flex-col gap-5">
      <div class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]">
        <BaseSkeleton class="h-5 w-24" />
        <div
          v-for="index in 5"
          :key="index"
          class="mt-5 flex gap-3.5"
        >
          <BaseSkeleton
            circle
            class="size-6 shrink-0"
          />
          <div class="flex flex-1 flex-col gap-2">
            <BaseSkeleton class="h-4 w-1/2" />
            <BaseSkeleton class="h-3 w-1/3" />
          </div>
        </div>
      </div>
      <div class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]">
        <BaseSkeleton class="h-5 w-32" />
        <BaseSkeleton class="mt-5 h-4 w-3/4" />
      </div>
    </div>
    <div class="flex min-w-0 flex-col gap-5">
      <div class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]">
        <BaseSkeleton class="h-5 w-20" />
        <BaseSkeleton
          v-for="index in 3"
          :key="index"
          class="mt-4 h-[74px] w-full rounded-card"
        />
      </div>
      <div class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]">
        <BaseSkeleton class="h-5 w-20" />
        <BaseSkeleton class="mt-4 h-[74px] w-full rounded-card" />
      </div>
    </div>
  </div>

  <div v-else-if="detail">
    <!-- Phones: the status tag sits under the title (the top bar has no room). -->
    <BaseTag
      v-if="tag"
      :tone="tag.tone"
      size="lg"
      class="mb-4 sm:hidden"
    >
      {{ tag.label }}
    </BaseTag>

    <div class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,610fr)_minmax(0,487fr)]">
      <div class="flex min-w-0 flex-col gap-5">
        <OrdersTimeline
          :steps="steps"
          :day="day"
        />
        <OrdersCalls
          :calls="callViews(detail.callLogs, now)"
          :can-log="canLogCalls"
          @log="logOpen = true"
        />
      </div>
      <div class="flex min-w-0 flex-col gap-5">
        <OrdersPeople :people="orderPeople(detail)" />
        <OrdersMoney
          :total="detail.total"
          :items="detail.items"
        />
        <OrdersStepIn />
      </div>
    </div>

    <OrdersLogCall
      v-if="canLogCalls"
      v-model:open="logOpen"
      :code="detail.code"
      :contacts="callContacts(detail)"
      :save="logCall"
    />
    <OrdersDelayed
      v-if="detail.stage === 'not_accepted'"
      v-model:open="delayOpen"
      :detail="detail"
      :row="row"
      :now="now"
    />
  </div>

  <section
    v-else
    class="mx-auto mt-6 w-full max-w-[560px] rounded-panel border border-line bg-surface p-6 text-center sm:mt-12 sm:p-8"
  >
    <template v-if="notFound">
      <h2 class="text-h3 text-ink">
        This order isn't live any more
      </h2>
      <p class="mt-2 text-body text-soft">
        It was confirmed, cancelled or doesn't exist.
      </p>
    </template>
    <template v-else>
      <h2 class="text-h3 text-ink">
        We couldn't load this order
      </h2>
      <p class="mt-2 text-body text-soft">
        {{ liveOrderError(error) }}
      </p>
      <BaseButton
        class="mt-6"
        variant="light"
        block
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </template>
    <BaseButton
      class="mt-3"
      :variant="notFound ? 'light' : 'secondary'"
      to="/live-orders"
      block
    >
      Back to Live orders
    </BaseButton>
  </section>
</template>
