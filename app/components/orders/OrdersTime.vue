<script setup lang="ts">
import type { TimeTone } from '~/composables/useLiveOrders'

/** Time in stage / countdown with a clock: red = not accepted, amber = late. */
defineProps<{ text: string, tone: TimeTone }>()

const TONES: Record<TimeTone, string> = { danger: 'text-danger', warning: 'text-warning', normal: 'text-ink' }
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 text-[15px] font-semibold leading-[normal] tabular-nums"
    :class="TONES[tone]"
  >
    <IconClock
      :size="15"
      class="shrink-0"
      :class="tone === 'normal' ? 'text-soft' : ''"
    />
    {{ text }}
  </span>
</template>
