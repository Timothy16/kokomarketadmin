<script setup lang="ts" generic="T extends string">
/**
 * Option card backed by a real radio (keyboard: arrows within the group). Selected = green border on g-25.
 * `dot` shows the radio circle ("Answered · sorting it"); without it the label is centred ("Shop · Grace").
 */
const props = withDefaults(defineProps<{ name: string, value: T, label: string, dot?: boolean }>(), { dot: false })
const model = defineModel<T | ''>({ required: true })
const selected = computed(() => model.value === props.value)
</script>

<template>
  <label
    class="flex min-h-[46px] cursor-pointer items-center gap-3 rounded-input border px-3.5 py-2 text-[15px] leading-[1.3] transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-g-500/25"
    :class="[
      selected ? 'border-[1.5px] border-g-500 bg-g-25 font-semibold text-g-700' : 'border-field bg-surface font-medium text-ink hover:bg-g-25',
      dot ? '' : 'justify-center text-center',
    ]"
  >
    <input
      v-model="model"
      type="radio"
      :name="name"
      :value="value"
      :class="dot
        ? 'size-5 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-field bg-surface transition-[border-width,border-color] checked:border-[6px] checked:border-g-500 focus-visible:outline-none'
        : 'sr-only'"
    >
    <span class="min-w-0">{{ label }}</span>
  </label>
</template>
