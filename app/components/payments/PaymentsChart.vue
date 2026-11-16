<script setup lang="ts">
/**
 * Orders per day (solid g-500) and Koko earned in hundreds of KSh (dashed amber), one shared axis.
 * Drawn in real pixels (the width is measured) so strokes, dots and the tooltip stay crisp.
 * Hover shows a crosshair and both values; a table carries the numbers for screen readers.
 */
const props = defineProps<{ days: readonly { day: string, orders: number, earned: number }[] }>()

const plot = ref<HTMLElement | null>(null)
const W = ref(640)
const H = 240
const PAD_TOP = 8
const GRID = [0.25, 0.5, 0.75, 1]

let observer: ResizeObserver | undefined
onMounted(() => {
  if (!plot.value) return
  observer = new ResizeObserver(([entry]) => {
    if (entry) W.value = Math.max(240, Math.round(entry.contentRect.width))
  })
  observer.observe(plot.value)
})
onBeforeUnmount(() => observer?.disconnect())

const top = computed(() => {
  const max = Math.max(...props.days.map(day => Math.max(day.orders, day.earned / 100)), 1)
  return Math.ceil(max / 100) * 100 + 40
})
const x = (index: number) => 4 + (index / Math.max(props.days.length - 1, 1)) * (W.value - 8)
const y = (value: number) => PAD_TOP + (H - PAD_TOP) * (1 - value / top.value)
const line = (values: number[]) => values.map((value, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(' ')
const ordersPath = computed(() => line(props.days.map(day => day.orders)))
const earnedPath = computed(() => line(props.days.map(day => day.earned / 100)))

const hovered = ref<number | null>(null)
function onMove(event: PointerEvent) {
  const box = plot.value?.getBoundingClientRect()
  if (!box?.width) return
  const ratio = (event.clientX - box.left) / box.width
  hovered.value = Math.min(props.days.length - 1, Math.max(0, Math.round(ratio * (props.days.length - 1))))
}

const TIP_W = 150
const tip = computed(() => {
  if (hovered.value === null) return null
  const day = props.days[hovered.value]
  if (!day) return null
  const cx = x(hovered.value)
  // Sit right of the crosshair, or left of it near the right edge.
  const tx = cx + 10 + TIP_W > W.value ? cx - 10 - TIP_W : cx + 10
  return { day, cx, tx, orders: y(day.orders), earned: y(day.earned / 100) }
})
</script>

<template>
  <section
    class="flex min-w-0 flex-col rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="orders-chart"
  >
    <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
      <h2
        id="orders-chart"
        class="text-lg font-bold leading-[normal] text-ink"
      >
        Orders per day · last 14 days
      </h2>
      <ul class="flex flex-wrap gap-x-5 gap-y-1 text-[15px] leading-[normal] text-soft">
        <li class="flex items-center gap-2">
          <span
            class="h-0.5 w-4 rounded-full bg-g-500"
            aria-hidden="true"
          />orders
        </li>
        <li class="flex items-center gap-2">
          <span
            class="w-4 border-t-2 border-dashed border-warning-solid"
            aria-hidden="true"
          />Koko earned (×100)
        </li>
      </ul>
    </div>

    <div
      ref="plot"
      class="mt-6 touch-pan-y"
      aria-hidden="true"
      @pointermove="onMove"
      @pointerdown="onMove"
      @pointerleave="hovered = null"
    >
      <svg
        :viewBox="`0 0 ${W} ${H}`"
        :width="W"
        :height="H"
        class="block h-auto w-full overflow-visible"
      >
        <line
          v-for="level in GRID"
          :key="level"
          x1="0"
          :x2="W"
          :y1="y(level * top)"
          :y2="y(level * top)"
          class="stroke-line"
        />
        <line
          x1="0"
          :x2="W"
          :y1="H - 0.5"
          :y2="H - 0.5"
          class="stroke-field"
        />
        <path
          :d="earnedPath"
          fill="none"
          class="stroke-warning-solid"
          stroke-width="2.5"
          stroke-dasharray="5 6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          :d="ordersPath"
          fill="none"
          class="stroke-g-500"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <g
          v-if="tip"
          class="pointer-events-none"
        >
          <line
            :x1="tip.cx"
            :x2="tip.cx"
            :y1="PAD_TOP"
            :y2="H"
            class="stroke-faint"
            stroke-dasharray="3 3"
          />
          <circle
            :cx="tip.cx"
            :cy="tip.orders"
            r="5"
            class="fill-g-500 stroke-surface"
            stroke-width="2"
          />
          <circle
            :cx="tip.cx"
            :cy="tip.earned"
            r="5"
            class="fill-warning-solid stroke-surface"
            stroke-width="2"
          />
          <rect
            :x="tip.tx"
            :y="PAD_TOP"
            :width="TIP_W"
            height="64"
            rx="10"
            class="fill-ink"
          />
          <text
            :x="tip.tx + 12"
            :y="PAD_TOP + 20"
            class="fill-surface text-[13px] font-bold"
          >{{ tip.day.day }}</text>
          <text
            :x="tip.tx + 12"
            :y="PAD_TOP + 38"
            class="fill-surface text-[13px]"
          >{{ tip.day.orders }} orders</text>
          <text
            :x="tip.tx + 12"
            :y="PAD_TOP + 55"
            class="fill-surface text-[13px]"
          >Earned {{ formatKsh(tip.day.earned) }}</text>
        </g>
      </svg>
    </div>
    <div
      class="mt-2 flex justify-between text-[13px] leading-[normal] text-faint"
      aria-hidden="true"
    >
      <span>{{ days[0]?.day }}</span>
      <span>{{ days[days.length - 1]?.day }}</span>
    </div>

    <div class="sr-only">
      <table>
        <caption>Orders and Koko earned per day, last 14 days</caption>
        <thead>
          <tr>
            <th scope="col">
              Day
            </th>
            <th scope="col">
              Orders
            </th>
            <th scope="col">
              Koko earned
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="day in days"
            :key="day.day"
          >
            <th scope="row">
              {{ day.day }}
            </th>
            <td>{{ day.orders }}</td>
            <td>{{ formatKsh(day.earned) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
