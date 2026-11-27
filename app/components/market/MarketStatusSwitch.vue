<script setup lang="ts">
import type { MarketCategoryStatus } from '#shared/types/admin-api'

/**
 * Live / Coming soon / Hidden for one category. Emits the choice; the parent decides (Live asks first).
 * `locked`: the admin can't change statuses, so it only shows the current one.
 */
defineProps<{ status: MarketCategoryStatus, name: string, locked?: boolean, busy?: boolean }>()
defineEmits<{ choose: [status: MarketCategoryStatus] }>()

const OPTIONS: MarketCategoryStatus[] = ['LIVE', 'COMING_SOON', 'HIDDEN']
const ACTIVE: Record<MarketCategoryStatus, string> = {
  LIVE: 'bg-surface text-g-700 shadow-sm',
  COMING_SOON: 'bg-surface text-warning shadow-sm',
  HIDDEN: 'bg-surface text-ink shadow-sm',
}
</script>

<template>
  <div
    class="grid h-11 w-full grid-cols-3 gap-1 rounded-input bg-chip p-1 sm:w-[288px]"
    role="group"
    :aria-label="locked ? `Status for ${name} (you can't change it)` : `Status for ${name}`"
    :aria-busy="busy || undefined"
  >
    <button
      v-for="option in OPTIONS"
      :key="option"
      type="button"
      class="whitespace-nowrap rounded-sm px-2 text-sm font-semibold leading-[normal] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-not-allowed"
      :class="status === option ? ACTIVE[option] : locked ? 'text-faint' : 'text-soft hover:text-ink disabled:hover:text-soft'"
      :aria-pressed="status === option"
      :disabled="locked || busy"
      @click="status !== option && $emit('choose', option)"
    >
      {{ CATEGORY_STATUS_LABELS[option] }}
    </button>
  </div>
</template>
