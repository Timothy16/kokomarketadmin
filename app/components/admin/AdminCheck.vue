<script setup lang="ts">
/** Green tick box for table rows (no visible label; `label` is read out). */
defineProps<{ label: string, indeterminate?: boolean }>()
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <span class="relative grid size-[22px] shrink-0 place-items-center">
    <input
      v-model="model"
      type="checkbox"
      class="peer absolute inset-0 size-[22px] cursor-pointer appearance-none rounded-badge border border-field bg-surface transition-colors checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25"
      :aria-label="label"
      :indeterminate="indeterminate"
    >
    <IconCheck
      :size="14"
      class="pointer-events-none relative text-white opacity-0 peer-checked:opacity-100"
    />
  </span>
</template>
