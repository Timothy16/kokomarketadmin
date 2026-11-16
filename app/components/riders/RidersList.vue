<script setup lang="ts">
import type { Rider } from '~/composables/useRiders'

/** Riders: bike, shift, status and this week's numbers. Add rider / Edit open the rider drawer. Filters are display only. */
const { riders } = useRiders()

const drawerOpen = ref(false)
const editing = ref<Rider | null>(null)
function add() {
  editing.value = null
  drawerOpen.value = true
}
function edit(rider: Rider) {
  editing.value = rider
  drawerOpen.value = true
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center gap-3">
      <!-- TODO: connect API. Filters are display only for now. -->
      <div class="-mx-4 flex min-w-0 flex-1 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        <AdminFilterButton label="All statuses" />
        <AdminFilterButton label="This week">
          <template #icon>
            <IconClock :size="16" />
          </template>
        </AdminFilterButton>
      </div>
      <BaseButton
        size="md"
        @click="add"
      >
        <IconPlus :size="17" />
        Add rider
      </BaseButton>
    </div>

    <!-- Desktop table -->
    <div class="mt-4 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Riders
        </caption>
        <colgroup>
          <col class="w-[20%]">
          <col class="w-[11.5%]">
          <col class="w-[11%]">
          <col class="w-[10.5%]">
          <col class="w-[10.5%]">
          <col class="w-[10.5%]">
          <col class="w-[9.5%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[21px] font-bold"
            >
              Rider
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Bike
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Usual shift
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Status
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              This week
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              On time
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Problems
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="rider in riders"
            :key="rider.id"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <th
              scope="row"
              class="h-[58px] py-2.5 pl-[21px] pr-3 font-normal"
            >
              <span class="flex items-center gap-3">
                <RidersAvatar :initials="rider.initials" />
                <span class="min-w-0">
                  <NuxtLink
                    :to="`/riders/${rider.id}`"
                    class="block truncate rounded-sm font-bold text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                  >{{ rider.name }}</NuxtLink>
                  <span class="mt-0.5 block truncate text-table text-soft">{{ rider.phone }}</span>
                </span>
              </span>
            </th>
            <td class="pr-3 text-ink">
              {{ rider.bike }}
            </td>
            <td class="pr-3 text-ink">
              {{ rider.shift }}
            </td>
            <td class="pr-3">
              <BaseTag :tone="RIDER_STATUS[rider.status].tone">
                {{ RIDER_STATUS[rider.status].label }}
              </BaseTag>
            </td>
            <td class="pr-3 text-ink">
              {{ rider.week.rides }} rides
            </td>
            <td class="pr-3 text-ink">
              {{ rider.week.onTime }} of {{ rider.week.rides }}
            </td>
            <td class="pr-3 text-ink">
              {{ rider.week.problems }}
            </td>
            <td class="pr-[21px] text-right">
              <button
                type="button"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Edit ${rider.name}`"
                @click="edit(rider)"
              >
                Edit
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per rider -->
    <ul class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="rider in riders"
        :key="rider.id"
        class="rounded-card border border-line bg-surface p-4 leading-[normal]"
      >
        <div class="flex items-center gap-3">
          <RidersAvatar :initials="rider.initials" />
          <div class="min-w-0 flex-1">
            <NuxtLink
              :to="`/riders/${rider.id}`"
              class="block truncate rounded-sm text-[15px] font-bold text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            >
              {{ rider.name }}
            </NuxtLink>
            <p class="mt-0.5 text-table text-soft">
              {{ rider.phone }}
            </p>
          </div>
          <BaseTag :tone="RIDER_STATUS[rider.status].tone">
            {{ RIDER_STATUS[rider.status].label }}
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt class="text-soft">
            Bike
          </dt>
          <dd class="text-right text-ink">
            {{ rider.bike }}
          </dd>
          <dt class="text-soft">
            Usual shift
          </dt>
          <dd class="text-right text-ink">
            {{ rider.shift }}
          </dd>
          <dt class="text-soft">
            This week
          </dt>
          <dd class="text-right text-ink">
            {{ rider.week.rides }} rides · {{ rider.week.onTime }} on time · {{ rider.week.problems }} {{ rider.week.problems === 1 ? 'problem' : 'problems' }}
          </dd>
        </dl>
        <div class="mt-3 border-t border-line pt-3">
          <BaseButton
            variant="light"
            size="sm"
            :aria-label="`Edit ${rider.name}`"
            @click="edit(rider)"
          >
            Edit
          </BaseButton>
        </div>
      </li>
    </ul>

    <p class="mt-4 flex items-start gap-2.5 rounded-card bg-g-50 px-4 py-3 text-[15px] leading-[1.5] text-ink">
      <IconLock
        :size="17"
        class="mt-0.5 shrink-0 text-g-700"
      />
      <span>Riders log in to the Koko Rider app with their phone number and PIN. <strong class="font-bold">Edit</strong> changes a rider's bike or shift, resets their PIN or switches them off.</span>
    </p>

    <RidersFormDrawer
      v-model:open="drawerOpen"
      :rider="editing"
    />
  </div>
</template>
