<script setup lang="ts">
import type { TimelineStep } from '~/composables/useLiveOrders'

/**
 * Done (green tick), changed by the shop (blue tick), current (ring), still to come (empty).
 * `title` renames it ("Ride steps"), `day` is the label on the right; `#before` / `#after` add content around the list.
 */
withDefaults(defineProps<{ steps: readonly TimelineStep[], title?: string, day?: string }>(), { title: 'Timeline', day: 'Today' })

const STATE_TEXT = { done: 'Done', changed: 'Changed', current: 'Now', todo: 'Not yet' } as const
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="timeline-heading"
  >
    <div class="flex items-baseline justify-between gap-3">
      <h2
        id="timeline-heading"
        class="text-[17px] font-bold leading-[normal] text-ink"
      >
        {{ title }}
      </h2>
      <span class="text-[15px] leading-[normal] text-soft">{{ day }}</span>
    </div>
    <slot name="before" />
    <ol class="mt-4">
      <li
        v-for="(step, index) in steps"
        :key="`${index}-${step.title}`"
        class="relative flex gap-3.5 pb-[18px] last:pb-0"
      >
        <!-- Connector to the next step -->
        <span
          v-if="index < steps.length - 1"
          class="absolute left-[11px] top-6 h-[calc(100%-24px)] w-0.5 bg-g-500"
          aria-hidden="true"
        />
        <span
          class="relative grid size-6 shrink-0 place-items-center rounded-full"
          :class="{
            'bg-g-500 text-white': step.state === 'done',
            'bg-info text-white': step.state === 'changed',
            'border-2 border-g-500 bg-surface ring-4 ring-g-50': step.state === 'current',
            'border-2 border-line bg-surface': step.state === 'todo',
          }"
          aria-hidden="true"
        >
          <IconCheck
            v-if="step.state === 'done' || step.state === 'changed'"
            :size="12"
          />
          <span
            v-else-if="step.state === 'current'"
            class="size-2 rounded-full bg-g-500"
          />
        </span>
        <div class="min-w-0 pt-px">
          <p
            class="text-base font-bold leading-[normal]"
            :class="{ 'text-info': step.state === 'changed', 'text-faint': step.state === 'todo', 'text-ink': step.state === 'done' || step.state === 'current' }"
          >
            <span class="sr-only">{{ STATE_TEXT[step.state] }}: </span>{{ step.title }}
          </p>
          <p
            v-if="step.sub"
            class="mt-1 text-[15px] leading-[1.35] text-soft"
          >
            {{ step.sub }}
          </p>
        </div>
      </li>
    </ol>
    <slot name="after" />
  </section>
</template>
