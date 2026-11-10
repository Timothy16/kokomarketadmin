<script setup lang="ts">
/**
 * On/off switch (44×26). A native checkbox with role="switch", so Space toggles it
 * and screen readers say "on/off". Label it with `aria-labelledby` or a wrapping <label>.
 */
defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{ id: string, disabled?: boolean }>(), { disabled: false })
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <span class="relative inline-flex h-[26px] w-11 shrink-0">
    <input
      :id="id"
      v-model="model"
      type="checkbox"
      role="switch"
      :disabled="disabled"
      class="peer absolute inset-0 cursor-pointer appearance-none rounded-full bg-field transition-colors duration-200 checked:bg-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25 disabled:cursor-not-allowed disabled:opacity-60"
      v-bind="$attrs"
    >
    <span
      class="pointer-events-none absolute left-[3px] top-[3px] size-5 rounded-full bg-surface shadow-sm transition-transform duration-200 ease-out-expo peer-checked:translate-x-[18px]"
      aria-hidden="true"
    />
  </span>
</template>
