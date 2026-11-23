<script setup lang="ts">
/**
 * "Today ▾", "All Shops ▾" … Display only for now. TODO: open a menu once the API exists.
 * `soon`: the API can't filter by this yet, so it is disabled with a "Coming soon" tag.
 */
defineProps<{ label: string, soon?: boolean }>()
</script>

<template>
  <button
    type="button"
    class="flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-input border border-line bg-surface px-3.5 text-[15px] font-semibold leading-[normal] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
    :class="soon ? 'cursor-not-allowed text-faint' : 'text-ink hover:bg-g-25'"
    :disabled="soon"
  >
    <span
      v-if="$slots.icon"
      class="text-soft"
      aria-hidden="true"
    ><slot name="icon" /></span>
    {{ label }}
    <BaseTag
      v-if="soon"
      tone="warning"
    >
      Coming soon
    </BaseTag>
    <IconChevronDown
      v-else
      :size="16"
      class="text-soft"
    />
  </button>
</template>
