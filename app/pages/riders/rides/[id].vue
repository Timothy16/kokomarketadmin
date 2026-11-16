<script setup lang="ts">
// One ride: the steps the rider tapped, who and where, their next ride, and step-in actions.
// KM-20490 and KM-20484 have details; other rides show "Coming soon".
definePageMeta({
  adminTitle: () => `Ride ${String(useRoute().params.id)}`,
  adminBreadcrumb: () => {
    const { rideFor, riderById } = useRiders()
    const ride = rideFor(String(useRoute().params.id))
    const rider = ride ? riderById(ride.riderId) : undefined
    const root = { label: 'Riders & logistics', to: '/riders' }
    return rider ? [root, { label: rider.name, to: `/riders/${rider.id}` }] : [root]
  },
  adminSearch: false,
  adminTitleTag: () => useRiders().rideFor(String(useRoute().params.id))?.status,
})

const route = useRoute()
const { rideFor, riderById } = useRiders()
const ride = computed(() => rideFor(String(route.params.id)))
const rider = computed(() => (ride.value ? riderById(ride.value.riderId) : undefined))
const first = computed(() => rider.value?.name.split(' ')[0] ?? '')
useSeoMeta({ title: () => `Ride ${route.params.id}` })

const assignFor = ref<string | null>(null)
const callButton = 'grid size-[38px] shrink-0 place-items-center rounded-full bg-g-50 text-g-700 transition-colors hover:bg-g-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
const stepIn = 'flex h-[46px] items-center justify-center gap-2 rounded-input border-[1.5px] border-field bg-surface px-3 text-[15px] font-bold leading-[normal] text-g-700 transition-colors hover:bg-g-25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30'
</script>

<template>
  <div v-if="ride && rider">
    <!-- Phones: the status tag sits under the title (the top bar has no room). -->
    <BaseTag
      :tone="ride.status.tone"
      size="lg"
      class="mb-4 sm:hidden"
    >
      {{ ride.status.label }}
    </BaseTag>

    <div class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,610fr)_minmax(0,487fr)] xl:items-start">
      <OrdersTimeline
        title="Ride steps"
        :steps="ride.steps"
      >
        <template #before>
          <RidersProgress
            :step="ride.step"
            class="mt-4 rounded-card bg-table-head px-4 py-3.5"
          />
        </template>
        <template #after>
          <p class="mt-5 flex items-start gap-2.5 rounded-card bg-g-50 px-4 py-3 text-[15px] leading-[1.5] text-ink">
            <IconLock
              :size="17"
              class="mt-0.5 shrink-0 text-g-700"
            />
            <span><strong class="font-bold">No live location yet.</strong> You see the last step {{ first }} tapped and the time since. If a step takes too long, call them.</span>
          </p>
        </template>
      </OrdersTimeline>

      <div class="flex min-w-0 flex-col gap-5">
        <!-- TODO: connect API. The call buttons are display only for now. -->
        <section
          class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
          aria-labelledby="ride-rider"
        >
          <h2
            id="ride-rider"
            class="text-[17px] font-bold leading-[normal] text-ink"
          >
            Rider
          </h2>
          <div class="mt-4 flex items-center gap-3 rounded-card border border-line p-3.5 sm:p-4">
            <RidersAvatar
              :initials="rider.initials"
              size="lg"
            />
            <div class="min-w-0 flex-1 leading-[normal]">
              <p class="text-[13px] text-soft">
                On shift since {{ rider.since }}
              </p>
              <p class="mt-1 text-base font-bold text-ink">
                {{ rider.name }} · {{ rider.bike }}
              </p>
              <p class="mt-1 text-sm leading-[1.4] text-soft">
                {{ rider.phone }} · {{ ride.riderLine }}
              </p>
            </div>
            <button
              type="button"
              :class="callButton"
              :aria-label="`Call ${rider.name}`"
            >
              <IconCall :size="17" />
            </button>
          </div>
        </section>

        <section
          class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
          aria-labelledby="ride-route"
        >
          <div class="flex items-baseline justify-between gap-3">
            <h2
              id="ride-route"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              Route
            </h2>
            <span class="text-[15px] text-soft">{{ ride.distance }}</span>
          </div>
          <div class="mt-4 flex flex-col gap-3">
            <div class="flex items-center gap-3 rounded-card border border-line p-3.5 sm:p-4">
              <ShopsLogo
                :logo="{ initials: `${ride.pickup.name.slice(0, 5).toUpperCase()}.`, tone: 'dark' }"
                size="lg"
              />
              <div class="min-w-0 flex-1 leading-[normal]">
                <p class="text-[13px] text-soft">
                  Picked up from
                </p>
                <p class="mt-1 text-base font-bold text-ink">
                  {{ ride.pickup.name }}
                </p>
                <p class="mt-1 text-sm leading-[1.4] text-soft">
                  {{ ride.pickup.line }}
                </p>
              </div>
              <button
                type="button"
                :class="callButton"
                :aria-label="`Call ${ride.pickup.name}`"
              >
                <IconCall :size="17" />
              </button>
            </div>
            <div class="flex items-center gap-3 rounded-card border border-line p-3.5 sm:p-4">
              <span
                class="grid size-12 shrink-0 place-items-center rounded-full bg-g-50 text-lg font-bold text-g-700"
                aria-hidden="true"
              >{{ ride.dropoff.initial }}</span>
              <div class="min-w-0 flex-1 leading-[normal]">
                <p class="text-[13px] text-soft">
                  Delivering to
                </p>
                <p class="mt-1 text-base font-bold text-ink">
                  {{ ride.dropoff.name }}
                </p>
                <p class="mt-1 text-sm leading-[1.4] text-soft">
                  {{ ride.dropoff.line }}
                </p>
              </div>
              <button
                type="button"
                :class="callButton"
                aria-label="Call the customer"
              >
                <IconCall :size="17" />
              </button>
            </div>
          </div>
        </section>

        <section
          v-if="ride.next"
          class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
          aria-labelledby="ride-next"
        >
          <div class="flex items-baseline justify-between gap-3">
            <h2
              id="ride-next"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              Next for {{ first }}
            </h2>
            <span class="text-[15px] font-bold text-warning">{{ ride.next.late }}</span>
          </div>
          <div class="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div class="min-w-0 leading-[normal]">
              <p class="text-base font-bold text-ink">
                {{ ride.next.order }} · {{ ride.next.shop }}
              </p>
              <p class="mt-1.5 text-[15px] leading-[1.4] text-soft">
                {{ ride.next.line }}
              </p>
            </div>
            <button
              type="button"
              class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
              @click="assignFor = ride.next.order"
            >
              Give to another rider
            </button>
          </div>
        </section>

        <section
          class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
          aria-labelledby="ride-step-in"
        >
          <div class="flex items-baseline justify-between gap-3">
            <h2
              id="ride-step-in"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              Step in
            </h2>
            <span class="text-[15px] text-soft">Logged with your name</span>
          </div>
          <div class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              :class="stepIn"
              @click="assignFor = ride.order"
            >
              <IconBike :size="17" />
              Change rider
            </button>
            <NuxtLink
              :to="ride.orderPage ? `/riders/orders/${ride.order}` : `/live-orders/${ride.order}`"
              :class="stepIn"
            >
              <IconArrowRight :size="17" />
              Open order
            </NuxtLink>
            <!-- TODO: Report a ride problem is not designed yet; display only. -->
            <button
              type="button"
              :class="stepIn"
            >
              <IconFlag :size="17" />
              Report a ride problem
            </button>
            <NuxtLink
              :to="`/riders/${rider.id}`"
              :class="stepIn"
            >
              <IconClock :size="17" />
              {{ first }}'s history
            </NuxtLink>
          </div>
        </section>
      </div>
    </div>

    <RidersAssignModal
      :order="assignFor"
      @close="assignFor = null"
    />
  </div>
  <AdminPlaceholder v-else />
</template>
