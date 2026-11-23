<script setup lang="ts">
/** "← Previous page · Next page →" for API lists that page with a cursor. Hidden when there is one page. */
defineProps<{ label: string, hasPrevious: boolean, hasNext: boolean, pending?: boolean }>()
defineEmits<{ previous: [], next: [] }>()

const link = 'flex items-center gap-1 rounded-sm px-1 py-2.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:cursor-progress disabled:opacity-60 sm:py-1'
</script>

<template>
  <nav
    v-if="hasPrevious || hasNext"
    class="-my-2 -mr-1 flex items-center gap-4 sm:my-0"
    :aria-label="label"
  >
    <button
      v-if="hasPrevious"
      type="button"
      :class="link"
      :disabled="pending"
      @click="$emit('previous')"
    >
      <IconArrowRight
        :size="16"
        class="rotate-180"
      />
      Previous page
    </button>
    <button
      v-if="hasNext"
      type="button"
      :class="link"
      :disabled="pending"
      @click="$emit('next')"
    >
      Next page
      <IconArrowRight :size="16" />
    </button>
  </nav>
</template>
