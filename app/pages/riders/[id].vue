<script setup lang="ts">
// One rider: who they are, this week's numbers and their rides.
definePageMeta({
  adminTitle: () => useRiders().riderById(String(useRoute().params.id))?.name ?? 'Rider',
  adminBreadcrumb: [{ label: 'Riders & logistics', to: '/riders' }, { label: 'Riders', to: '/riders?tab=riders' }],
  adminSearch: false,
  adminTitleTag: () => {
    const { riderById, live, liveStatus } = useRiders()
    const rider = riderById(String(useRoute().params.id))
    if (!rider) return undefined
    const ride = live.value.find(item => item.riderId === rider.id)
    if (ride) return liveStatus(ride)
    return rider.status === 'offline' ? { label: 'Offline', tone: 'neutral' } : { label: 'Online', tone: 'success' }
  },
})

const route = useRoute()
const { riderById, historyFor } = useRiders()
const rider = computed(() => riderById(String(route.params.id)))
const rides = computed(() => (rider.value ? historyFor(rider.value.id) : []))
useSeoMeta({ title: () => rider.value?.name ?? 'Rider' })

const editOpen = ref(false)
</script>

<template>
  <div v-if="rider">
    <section class="flex flex-wrap items-center gap-4 rounded-panel border border-line bg-surface p-4 sm:p-[18px] sm:px-[22px]">
      <RidersAvatar
        :initials="rider.initials"
        size="xl"
      />
      <div class="min-w-0 flex-1 leading-[normal]">
        <h2 class="text-[22px] font-bold tracking-[-0.02em] text-ink">
          {{ rider.name }}
        </h2>
        <p class="mt-1.5 text-[15px] leading-[1.45] text-soft">
          {{ rider.phone }} · Bike {{ rider.bike }} · Usual shift {{ rider.shift }} · Rider since {{ rider.riderSince }}
        </p>
      </div>
      <div class="flex w-full gap-2.5 sm:w-auto">
        <!-- TODO: connect API. Call is display only for now. -->
        <BaseButton
          variant="secondary"
          size="md"
          class="flex-1 sm:flex-none"
          :aria-label="`Call ${rider.name}`"
        >
          <IconCall :size="16" />
          Call
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="md"
          class="flex-1 sm:flex-none"
          @click="editOpen = true"
        >
          Edit rider
        </BaseButton>
      </div>
    </section>

    <ul class="mt-4 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <AdminStat
        label="Rides this week"
        :value="String(rider.week.rides)"
        :note="`${rider.week.today} today`"
      />
      <AdminStat
        label="On time at the shop"
        :value="`${rider.week.onTime} of ${rider.week.rides}`"
        :note="rider.week.onTime === rider.week.rides ? 'None late' : `${rider.week.rides - rider.week.onTime} late`"
      />
      <AdminStat
        label="Declined"
        :value="String(rider.week.declined)"
        :note="`${rider.week.declinedToday} today`"
      />
      <AdminStat
        label="Problems"
        :value="String(rider.week.problems)"
        :note="rider.week.problemNote ?? 'None this week'"
        :tone="rider.week.problems ? 'warning' : 'ink'"
      />
    </ul>

    <!-- TODO: connect API. Filters are display only for now. -->
    <div class="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
      <AdminFilterButton label="This week">
        <template #icon>
          <IconClock :size="16" />
        </template>
      </AdminFilterButton>
      <AdminFilterButton label="All results" />
    </div>

    <RidersRides
      v-if="rides.length"
      class="mt-4"
      :rows="rides"
      :caption="`${rider.name}'s rides this week`"
      :show-rider="false"
    />
    <p
      v-else
      class="mt-4 rounded-card border border-line bg-surface px-5 py-8 text-center text-[15px] text-soft"
    >
      No rides yet this week.
    </p>

    <div
      v-if="rides.length"
      class="mt-4 flex items-center justify-between gap-3"
    >
      <p class="text-[13px] text-soft md:text-sm">
        Showing {{ rides.length }} of {{ rider.week.rides + rider.week.declined }} this week ({{ rider.week.rides }} rides, {{ rider.week.declined }} declined)
      </p>
      <button
        type="button"
        class="flex shrink-0 items-center gap-1 -my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      >
        Next page
        <IconArrowRight :size="16" />
      </button>
    </div>

    <RidersFormDrawer
      v-model:open="editOpen"
      :rider="rider"
    />
  </div>
  <AdminPlaceholder v-else />
</template>
