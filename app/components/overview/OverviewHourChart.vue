<script setup lang="ts">
/**
 * Orders by hour (single series). Resting bars `chart-bar`, the current hour `g-500`.
 * Thin bars, 4px rounded tops anchored to the baseline, a hover tooltip per bar, and a table
 * for screen readers (the pale bars are below 3:1 contrast, so the numbers must be readable too).
 */
const props = defineProps<{ values: readonly number[], nowHour: number }>()

const W = 600
const SLOT = W / 24
const BAR = 19
const TOP = 34 // room for the tooltip above the tallest bar
const BASE = 170
const max = computed(() => Math.max(...props.values, 1))

const hourLabel = (hour: number) => {
  if (hour === 0) return '12 AM'
  if (hour === 12) return '12 PM'
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`
}

/** Bar path with 4px rounded top corners and a flat base on the baseline. */
function barPath(index: number) {
  const value = props.values[index] ?? 0
  const h = Math.max(4, ((BASE - TOP) * value) / max.value)
  const x = index * SLOT + (SLOT - BAR) / 2
  const y = BASE - h
  const r = Math.min(4, h)
  return `M${x},${BASE} V${y + r} Q${x},${y} ${x + r},${y} H${x + BAR - r} Q${x + BAR},${y} ${x + BAR},${y + r} V${BASE} Z`
}

const hovered = ref<number | null>(null)
const tip = computed(() => {
  if (hovered.value === null) return null
  const index = hovered.value
  const value = props.values[index] ?? 0
  const h = Math.max(4, ((BASE - TOP) * value) / max.value)
  const text = `${hourLabel(index)} · ${value} orders`
  const width = text.length * 7.2 + 20
  const cx = index * SLOT + SLOT / 2
  const x = Math.min(Math.max(cx - width / 2, 0), W - width)
  return { text, width, x, y: BASE - h - 34 }
})
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="hours-heading"
  >
    <div class="flex items-baseline justify-between gap-3">
      <h2
        id="hours-heading"
        class="text-[17px] font-bold leading-[normal] text-ink"
      >
        Orders by hour
      </h2>
      <span class="text-[15px] leading-[normal] text-soft">Today · now {{ hourLabel(nowHour) }}</span>
    </div>

    <div class="mt-3">
      <svg
        :viewBox="`0 0 ${W} ${BASE}`"
        class="block h-auto w-full"
        aria-hidden="true"
        @mouseleave="hovered = null"
      >
        <g
          v-for="(_, index) in values"
          :key="index"
          @mouseenter="hovered = index"
        >
          <!-- Hit area bigger than the bar -->
          <rect
            :x="index * SLOT"
            y="0"
            :width="SLOT"
            :height="BASE"
            fill="transparent"
          />
          <path
            :d="barPath(index)"
            class="transition-colors"
            :class="index === nowHour ? 'fill-g-500' : hovered === index ? 'fill-g-300' : 'fill-chart-bar'"
          />
        </g>
        <g
          v-if="tip"
          class="pointer-events-none"
        >
          <rect
            :x="tip.x"
            :y="tip.y"
            :width="tip.width"
            height="26"
            rx="6"
            class="fill-ink"
          />
          <text
            :x="tip.x + tip.width / 2"
            :y="tip.y + 17"
            text-anchor="middle"
            class="fill-surface text-[12px] font-semibold"
          >{{ tip.text }}</text>
        </g>
      </svg>
      <!-- Hour labels every 3 hours, in HTML so they stay readable on phones -->
      <div
        class="mt-2 grid grid-cols-8 text-[13px] leading-[normal] text-faint"
        aria-hidden="true"
      >
        <span
          v-for="hour in [0, 3, 6, 9, 12, 15, 18, 21]"
          :key="hour"
          class="pl-1.5"
        >{{ hour }}</span>
      </div>
    </div>

    <!-- sr-only on the wrapper: a <table> itself ignores the 1px size and would stretch the page. -->
    <div class="sr-only">
      <table>
        <caption>Orders by hour today</caption>
        <thead>
          <tr>
            <th scope="col">
              Hour
            </th>
            <th scope="col">
              Orders
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(value, index) in values"
            :key="index"
          >
            <th scope="row">
              {{ hourLabel(index) }}{{ index === nowHour ? ' (now)' : '' }}
            </th>
            <td>{{ value }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
