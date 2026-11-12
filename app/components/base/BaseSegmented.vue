<script setup lang="ts" generic="T extends string">
import type { SegmentedOption } from '~/types/ui'

/**
 * Segmented tabs ("Waiting / Done", "All live 17 / Not accepted 1 …"): toggle buttons with
 * aria-pressed. Optional count pills; `alert` makes the pill red. Scrolls sideways on phones.
 */
withDefaults(
  defineProps<{ options: readonly SegmentedOption<T>[], label: string, size?: 'md' | 'lg', variant?: 'outline' | 'soft' }>(),
  { size: 'md', variant: 'outline' },
)
const model = defineModel<T>({ required: true })
</script>

<template>
  <div
    class="flex max-w-full items-center gap-1 overflow-x-auto rounded-input p-[3px] [scrollbar-width:none]"
    :class="[size === 'lg' ? 'h-[42px]' : 'h-[38px]', variant === 'soft' ? 'bg-chip' : 'border border-line bg-surface']"
    role="group"
    :aria-label="label"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="flex h-full shrink-0 items-center gap-2 whitespace-nowrap rounded-sm px-3.5 text-[15px] leading-[normal] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-g-500"
      :class="model === option.value
        ? variant === 'soft' ? 'bg-surface font-bold text-g-700 shadow-sm' : 'bg-g-50 font-bold text-g-700'
        : 'font-medium text-soft hover:text-ink'"
      :aria-pressed="model === option.value"
      @click="model = option.value"
    >
      {{ option.label }}
      <span
        v-if="option.count !== undefined"
        class="grid h-[22px] min-w-[22px] place-items-center rounded-full px-1.5 text-badge leading-none"
        :class="option.alert && option.count
          ? 'bg-danger-solid text-white'
          : model === option.value ? 'bg-surface text-g-700' : 'bg-chip text-soft'"
      >{{ option.count }}</span>
    </button>
  </div>
</template>
