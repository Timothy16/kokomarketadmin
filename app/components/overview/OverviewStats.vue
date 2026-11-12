<script setup lang="ts">
const { stats, waiting, approvalsNote } = useOverview()

// Delivery / pickup split bar, in % of the bar (2% gap between the two parts).
const deliveryShare = (stats.delivery / stats.orders) * 100
const card = 'rounded-card border border-line bg-surface px-4 py-4 md:px-5 md:py-5'
const label = 'flex items-center gap-2 text-[15px] leading-[normal] text-soft'
const value = 'mt-3 text-[26px] font-extrabold leading-none tracking-[-0.035em] md:text-kpi md:leading-none'
const note = 'mt-3 text-sm leading-[1.35] text-soft'
</script>

<template>
  <ul class="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-5">
    <li :class="card">
      <p :class="label">
        <IconReceipt
          :size="16"
          class="shrink-0"
        />Orders today
      </p>
      <p :class="[value, 'text-ink']">
        {{ stats.orders }}
      </p>
      <svg
        class="mt-4 h-1.5 w-full"
        role="img"
        :aria-label="`${stats.delivery} delivery, ${stats.pickup} pickup`"
      >
        <rect
          x="0"
          y="0"
          :width="`${deliveryShare - 1}%`"
          height="6"
          rx="3"
          class="fill-primary"
        />
        <rect
          :x="`${deliveryShare + 1}%`"
          y="0"
          :width="`${100 - deliveryShare - 1}%`"
          height="6"
          rx="3"
          class="fill-chart-pickup"
        />
      </svg>
      <p class="mt-1.5 text-sm leading-[1.35] text-soft">
        {{ stats.delivery }} delivery · {{ stats.pickup }} pickup
      </p>
    </li>
    <li :class="card">
      <p :class="label">
        <IconWallet
          :size="16"
          class="shrink-0"
        />Customers paid
      </p>
      <p :class="[value, 'text-ink']">
        {{ stats.paid }}
      </p>
      <p :class="note">
        Food, packaging, delivery
      </p>
    </li>
    <li :class="card">
      <p :class="label">
        <IconPercent class="shrink-0" />Koko commission
      </p>
      <p :class="[value, 'text-ink']">
        {{ stats.commission }}
      </p>
      <p :class="note">
        10% delivery · 5% pickup
      </p>
    </li>
    <li :class="card">
      <p :class="label">
        <IconBike
          :size="16"
          class="shrink-0"
        />Delivery fees
      </p>
      <p :class="[value, 'text-ink']">
        {{ stats.deliveryFees }}
      </p>
      <p :class="note">
        {{ stats.delivery }} deliveries · all to Koko
      </p>
    </li>
    <li :class="card">
      <NuxtLink
        to="/approvals"
        class="-m-1 block rounded-input p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      >
        <p :class="label">
          <IconCheckSquare
            :size="16"
            class="shrink-0"
          />Approvals waiting
        </p>
        <p
          :class="[value, 'text-warning']"
        >
          {{ waiting.length }}
        </p>
        <p :class="note">
          {{ approvalsNote }}
        </p>
      </NuxtLink>
    </li>
  </ul>
</template>
