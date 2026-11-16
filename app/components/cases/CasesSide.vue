<script setup lang="ts">
import type { CaseSide } from '~/composables/useProblemCases'

/** One side of a case: CUSTOMER or SHOP, what they said, their photos and a few facts. */
defineProps<{ label: string, side: CaseSide }>()
</script>

<template>
  <section
    class="flex min-w-0 flex-col rounded-panel border border-line bg-surface p-5 sm:px-[22px]"
    :aria-label="label"
  >
    <h2 class="text-[13px] font-bold uppercase leading-[normal] tracking-[0.08em] text-faint">
      {{ label }}
    </h2>
    <div class="mt-3 flex items-start gap-3">
      <slot name="avatar" />
      <div class="min-w-0 leading-[normal]">
        <p class="text-[17px] font-bold text-ink">
          {{ side.name }}
        </p>
        <p class="mt-1 text-table leading-[1.5] text-soft">
          {{ side.line }}
        </p>
      </div>
    </div>
    <slot name="tag" />
    <blockquote class="mt-3 rounded-card bg-table-head px-4 py-3 text-[15.5px] leading-[1.55] text-ink">
      "{{ side.quote }}"
    </blockquote>
    <div
      v-if="side.photos.length"
      class="mt-3 flex flex-wrap gap-2.5"
    >
      <CasesPhoto
        v-for="(photo, index) in side.photos"
        :key="photo"
        :src="photo"
        :alt="`${label === 'Customer' ? 'Customer' : 'Shop'} photo ${index + 1}`"
      />
    </div>
    <dl class="mt-4 text-[15px] leading-[normal]">
      <div
        v-for="row in side.rows"
        :key="row.label"
        class="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0"
      >
        <dt class="text-soft">
          {{ row.label }}
        </dt>
        <dd class="text-right font-semibold text-ink">
          {{ row.value }}
        </dd>
      </div>
    </dl>
  </section>
</template>
