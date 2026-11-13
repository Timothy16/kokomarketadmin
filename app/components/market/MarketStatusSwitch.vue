<script setup lang="ts">
import type { CategoryStatus } from '~/composables/useMarketSettings'

/** Live / Coming soon / Hidden for one category. Emits the choice; the parent decides (Live asks first). */
defineProps<{ status: CategoryStatus, name: string }>()
defineEmits<{ choose: [status: CategoryStatus] }>()

const OPTIONS: CategoryStatus[] = ['live', 'soon', 'hidden']
const ACTIVE: Record<CategoryStatus, string> = {
  live: 'bg-surface text-g-700 shadow-sm',
  soon: 'bg-surface text-warning shadow-sm',
  hidden: 'bg-surface text-ink shadow-sm',
}
</script>

<template>
  <div
    class="grid h-11 w-full grid-cols-3 gap-1 rounded-input bg-chip p-1 sm:w-[288px]"
    role="group"
    :aria-label="`Status for ${name}`"
  >
    <button
      v-for="option in OPTIONS"
      :key="option"
      type="button"
      class="whitespace-nowrap rounded-sm px-2 text-sm font-semibold leading-[normal] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      :class="status === option ? ACTIVE[option] : 'text-soft hover:text-ink'"
      :aria-pressed="status === option"
      @click="status !== option && $emit('choose', option)"
    >
      {{ CATEGORY_STATUS_LABELS[option] }}
    </button>
  </div>
</template>
