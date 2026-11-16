<script setup lang="ts">
import type { PastRide } from '~/composables/useRiders'

/** Past rides: shop to customer, when the rider reached the shop, delivered, ride time, result. Open goes to the ride. */
withDefaults(defineProps<{ rows: readonly PastRide[], caption: string, showRider?: boolean }>(), { showRider: true })

const { riderById } = useRiders()
const reached = (ride: PastRide) => ride.reachedShop
  ? { text: ride.reachedShop.text, tone: ride.reachedShop.late ? 'text-warning' : 'text-success' }
  : { text: '—', tone: 'text-danger' }
</script>

<template>
  <div>
    <!-- Desktop table -->
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          {{ caption }}
        </caption>
        <colgroup>
          <col class="w-[10.5%]">
          <col
            v-if="showRider"
            class="w-[10.9%]"
          >
          <col :class="showRider ? 'w-[23.9%]' : 'w-[30.3%]'">
          <col :class="showRider ? 'w-[14.5%]' : 'w-[15.4%]'">
          <col class="w-[10%]">
          <col class="w-[9.1%]">
          <col class="w-[11%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[21px] font-bold"
            >
              Order
            </th>
            <th
              v-if="showRider"
              scope="col"
              class="font-bold"
            >
              Rider
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Shop to customer
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Reached shop
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Delivered
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Ride time
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Result
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="ride in rows"
            :key="ride.order"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <th
              scope="row"
              class="h-[58px] pl-[21px] pr-3 font-bold text-ink"
            >
              {{ ride.order }}
            </th>
            <td
              v-if="showRider"
              class="truncate pr-3 text-ink"
            >
              {{ riderById(ride.riderId)?.short }}
            </td>
            <td class="py-2.5 pr-3">
              <span class="block truncate font-bold text-ink">{{ ride.route }}</span>
              <span class="mt-0.5 block truncate text-table text-soft">{{ ride.sub }}</span>
            </td>
            <td
              class="whitespace-nowrap pr-3 font-bold"
              :class="reached(ride).tone"
            >
              {{ reached(ride).text }}
            </td>
            <td class="pr-3 text-ink">
              {{ ride.delivered }}
            </td>
            <td class="pr-3 text-ink">
              {{ ride.rideTime }}
            </td>
            <td class="pr-3">
              <BaseTag :tone="RESULT_TAG[ride.result].tone">
                {{ RESULT_TAG[ride.result].label }}
              </BaseTag>
            </td>
            <td class="pr-[21px] text-right">
              <NuxtLink
                :to="`/riders/rides/${ride.order}`"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Open ride ${ride.order}`"
              >
                Open
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per ride -->
    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="ride in rows"
        :key="ride.order"
        class="flex flex-col rounded-card border border-line bg-surface p-4 leading-[normal]"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-[15px] font-bold text-ink">
              {{ ride.order }}<template v-if="showRider">
                · {{ riderById(ride.riderId)?.short }}
              </template>
            </h3>
            <p class="mt-1 text-table text-ink">
              {{ ride.route }}
            </p>
            <p class="mt-0.5 text-table text-soft">
              {{ ride.sub }}
            </p>
          </div>
          <BaseTag :tone="RESULT_TAG[ride.result].tone">
            {{ RESULT_TAG[ride.result].label }}
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt class="text-soft">
            Reached shop
          </dt>
          <dd
            class="text-right font-bold"
            :class="reached(ride).tone"
          >
            {{ reached(ride).text }}
          </dd>
          <dt class="text-soft">
            Delivered
          </dt>
          <dd class="text-right text-ink">
            {{ ride.delivered }}
          </dd>
          <dt class="text-soft">
            Ride time
          </dt>
          <dd class="text-right text-ink">
            {{ ride.rideTime }}
          </dd>
        </dl>
        <div class="mt-auto pt-3">
          <div class="border-t border-line pt-3">
            <BaseButton
              variant="light"
              size="sm"
              :to="`/riders/rides/${ride.order}`"
              :aria-label="`Open ride ${ride.order}`"
            >
              Open
            </BaseButton>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
