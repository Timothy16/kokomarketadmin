<script setup lang="ts" generic="T extends string">
import type { SegmentedOption } from '~/types/ui'

/**
 * Page tabs with a green underline ("All shops 17 · Applications 3 …"). Toggle buttons with
 * aria-pressed; count pills (amber when `alert`). Scrolls sideways on phones.
 */
defineProps<{ options: readonly SegmentedOption<T>[], label: string }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <div
    class="-mx-4 flex gap-6 overflow-x-auto border-b border-line px-4 [scrollbar-width:none] md:mx-0 md:gap-9 md:px-0"
    role="group"
    :aria-label="label"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="relative flex h-11 shrink-0 items-center gap-2 whitespace-nowrap text-[17px] leading-[normal] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-g-500"
      :class="model === option.value ? 'font-semibold text-g-700' : 'font-medium text-soft hover:text-ink'"
      :aria-pressed="model === option.value"
      @click="model = option.value"
    >
      {{ option.label }}
      <span
        v-if="option.count !== undefined"
        class="grid h-[22px] min-w-[22px] place-items-center rounded-full px-1.5 text-badge leading-none"
        :class="option.alert && option.count ? 'bg-warning-bg text-warning' : 'bg-chip text-soft'"
      >{{ option.count }}</span>
      <span
        v-if="model === option.value"
        class="absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-g-500"
        aria-hidden="true"
      />
    </button>
  </div>
</template>
