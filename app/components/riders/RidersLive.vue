<script setup lang="ts">
import type { Delivery } from '~/composables/useRiders'

/**
 * Live: riders on shift (what they're doing now) and the delivery orders right now.
 * Assign rider opens the picker; Call / Rider / Shop calls are display only until calling exists.
 */
const { live, deliveries, riderById, liveStatus } = useRiders()
const assignFor = ref<string | null>(null)

const actions = (delivery: Delivery) => {
  if (delivery.stage === 'needs-rider') return ['assign', 'shop'] as const
  if (delivery.stage === 'queued' || delivery.stage === 'to-shop') return ['rider', 'shop'] as const
  if (delivery.stage === 'delivered') return ['open'] as const
  return ['rider', 'open'] as const
}
const atShop = (delivery: Delivery) => {
  if (delivery.atShop) return { text: delivery.atShop.text, tone: delivery.atShop.late ? 'text-warning' : 'text-success' }
  if (delivery.stage === 'needs-rider') return { text: '—', tone: 'text-danger' }
  return { text: 'On the way', tone: 'text-soft' }
}
const riderName = (delivery: Delivery) => (delivery.riderId ? riderById(delivery.riderId)?.short : 'No rider')
</script>

<template>
  <div>
    <ul class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <li
        v-for="ride in live"
        :key="ride.riderId"
        class="flex min-w-0 flex-col rounded-panel border border-line bg-surface p-4 sm:p-[18px]"
      >
        <div class="flex items-center gap-3">
          <RidersAvatar
            :initials="riderById(ride.riderId)?.initials ?? ''"
            size="lg"
          />
          <div class="min-w-0 flex-1 leading-[normal]">
            <NuxtLink
              :to="`/riders/${ride.riderId}`"
              class="block truncate rounded-sm text-lg font-bold text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            >
              {{ riderById(ride.riderId)?.name }}
            </NuxtLink>
            <p class="mt-1 truncate text-sm text-soft">
              {{ riderById(ride.riderId)?.bike }} · since {{ riderById(ride.riderId)?.since }}
            </p>
          </div>
          <BaseTag
            :tone="liveStatus(ride).tone"
            size="lg"
          >
            <span
              class="size-1.5 rounded-full bg-current"
              aria-hidden="true"
            />
            {{ liveStatus(ride).label }}
          </BaseTag>
        </div>
        <div class="mt-4 flex-1 rounded-card bg-table-head px-4 py-3.5 leading-[normal]">
          <p class="text-base font-bold text-ink">
            {{ ride.title }}
          </p>
          <p class="mt-1.5 text-[15px] leading-[1.4] text-ink">
            {{ ride.line }}
          </p>
          <RidersProgress
            :step="ride.step"
            class="mt-3"
          />
        </div>
        <!-- TODO: connect API. Call is display only for now. -->
        <div class="mt-4 grid grid-cols-2 gap-3">
          <BaseButton
            variant="secondary"
            size="md"
            :aria-label="`Call ${riderById(ride.riderId)?.name}`"
          >
            <IconCall :size="16" />
            Call
          </BaseButton>
          <BaseButton
            v-if="ride.order"
            variant="secondary"
            size="md"
            :to="`/riders/rides/${ride.order}`"
          >
            <IconArrowRight :size="16" />
            Open ride
          </BaseButton>
          <BaseButton
            v-else
            variant="secondary"
            size="md"
            :to="`/riders/${ride.riderId}`"
          >
            <IconClock :size="16" />
            History
          </BaseButton>
        </div>
      </li>
    </ul>

    <div class="mt-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 class="text-lg font-bold leading-[normal] text-ink">
        Delivery orders right now
      </h2>
      <p class="text-[15px] text-soft">
        Riders must reach the shop before the ready time
      </p>
    </div>

    <!-- Desktop table -->
    <div class="mt-3 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Delivery orders right now
        </caption>
        <colgroup>
          <col class="w-[10.4%]">
          <col class="w-[14.6%]">
          <col class="w-[13.4%]">
          <col class="w-[12%]">
          <col class="w-[9%]">
          <col class="w-[13.4%]">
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
              scope="col"
              class="font-bold"
            >
              Shop
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Rider
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Stage
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Ready at
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Rider at shop
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="delivery in deliveries"
            :key="delivery.order"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
            :class="delivery.stage === 'needs-rider' ? 'bg-row-highlight' : ''"
          >
            <th
              scope="row"
              class="h-[58px] whitespace-nowrap pl-[21px] pr-3 font-bold text-ink"
            >
              {{ delivery.order }}
            </th>
            <td class="py-2.5 pr-3">
              <span class="block truncate font-bold text-ink">{{ delivery.shop }}</span>
              <span class="mt-0.5 block truncate text-table text-soft">{{ delivery.landmark }}</span>
            </td>
            <td class="py-2.5 pr-3">
              <span class="block truncate font-bold text-ink">{{ riderName(delivery) }}</span>
              <span class="mt-0.5 block truncate text-table text-soft">{{ delivery.riderLine }}</span>
            </td>
            <td class="pr-3 text-ink">
              {{ STAGE_TEXT[delivery.stage] }}
            </td>
            <td class="pr-3 text-ink">
              {{ delivery.readyAt }}
            </td>
            <td
              class="whitespace-nowrap pr-3 font-bold"
              :class="atShop(delivery).tone"
            >
              {{ atShop(delivery).text }}
            </td>
            <td class="pr-[21px]">
              <RidersDeliveryActions
                :delivery="delivery"
                :actions="actions(delivery)"
                @assign="assignFor = delivery.order"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per order -->
    <ul class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="delivery in deliveries"
        :key="delivery.order"
        class="flex flex-col rounded-card border p-4 leading-[normal]"
        :class="delivery.stage === 'needs-rider' ? 'border-warning-line bg-row-highlight' : 'border-line bg-surface'"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-[15px] font-bold text-ink">
              {{ delivery.order }} · {{ STAGE_TEXT[delivery.stage] }}
            </h3>
            <p class="mt-1 text-table text-soft">
              {{ delivery.shop }} · {{ delivery.landmark }}
            </p>
          </div>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt class="text-soft">
            Rider
          </dt>
          <dd class="text-right text-ink">
            <span class="font-bold">{{ riderName(delivery) }}</span> · {{ delivery.riderLine }}
          </dd>
          <dt class="text-soft">
            Ready at
          </dt>
          <dd class="text-right text-ink">
            {{ delivery.readyAt }}
          </dd>
          <dt class="text-soft">
            Rider at shop
          </dt>
          <dd
            class="text-right font-bold"
            :class="atShop(delivery).tone"
          >
            {{ atShop(delivery).text }}
          </dd>
        </dl>
        <div class="mt-auto pt-3">
          <RidersDeliveryActions
            class="border-t border-line pt-3"
            :delivery="delivery"
            :actions="actions(delivery)"
            stretch
            @assign="assignFor = delivery.order"
          />
        </div>
      </li>
    </ul>

    <RidersAssignModal
      :order="assignFor"
      @close="assignFor = null"
    />
  </div>
</template>
