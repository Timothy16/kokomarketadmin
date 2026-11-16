<script setup lang="ts">
import type { NeedIcon } from '~/composables/useOverview'

/** "Needs someone now". TODO: Assign and Call are display-only until those flows are designed. */
const { needs } = useOverview()

const TILES: Record<NeedIcon, string> = {
  'rider': 'bg-danger-bg text-danger-solid',
  'late': 'bg-warning-bg text-warning',
  'not-accepted': 'bg-danger-bg text-danger-solid',
  'refund': 'bg-info-bg text-info',
  'pricing': 'bg-warning-bg text-warning',
  'shop': 'bg-g-50 text-g-700',
}
const action = 'shrink-0 -my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="needs-heading"
  >
    <div class="flex items-baseline justify-between gap-3 border-b border-line pb-4">
      <h2
        id="needs-heading"
        class="text-[19px] font-bold leading-[normal] text-ink"
      >
        Needs someone now
      </h2>
      <NuxtLink
        to="/live-orders"
        :class="action"
      >
        Live orders
      </NuxtLink>
    </div>
    <ul>
      <li
        v-for="item in needs"
        :key="item.id"
        class="flex items-start gap-3.5 border-b border-line py-4 last:border-0"
      >
        <span
          class="grid size-[34px] shrink-0 place-items-center rounded-sm"
          :class="TILES[item.icon]"
          aria-hidden="true"
        >
          <IconBike
            v-if="item.icon === 'rider'"
            :size="16"
          />
          <IconClock
            v-else-if="item.icon === 'late' || item.icon === 'not-accepted'"
            :size="17"
          />
          <IconUndo
            v-else-if="item.icon === 'refund'"
            :size="17"
          />
          <IconSliders
            v-else-if="item.icon === 'pricing'"
            :size="17"
          />
          <IconStore
            v-else
            :size="17"
          />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-base font-bold leading-[1.3] text-ink">
            {{ item.title }}
          </p>
          <p class="mt-1 text-sm leading-[1.4] text-soft">
            {{ item.sub }}
          </p>
        </div>
        <NuxtLink
          v-if="item.to"
          :to="item.to"
          :class="action"
          :aria-label="`${item.action}: ${item.title}`"
        >
          {{ item.action }}
        </NuxtLink>
        <button
          v-else
          type="button"
          :class="action"
          :aria-label="`${item.action}: ${item.title}`"
        >
          {{ item.action }}
        </button>
      </li>
    </ul>
  </section>
</template>
