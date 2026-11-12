<script setup lang="ts">
/** "Today ▾", "All Shops ▾" … Display only for now. TODO: open a menu once the API exists. */
defineProps<{ label: string }>()
</script>

<template>
  <button
    type="button"
    class="flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-input border border-line bg-surface px-3.5 text-[15px] font-semibold leading-[normal] text-ink transition-colors hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
  >
    <span
      v-if="$slots.icon"
      class="text-soft"
      aria-hidden="true"
    ><slot name="icon" /></span>
    {{ label }}
    <IconChevronDown
      :size="16"
      class="text-soft"
    />
  </button>
</template>
