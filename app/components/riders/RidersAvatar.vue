<script setup lang="ts">
/** Rider initials on the dark sidebar green with a mint ring. `muted` greys it out (can't take a ride). */
withDefaults(defineProps<{ initials: string, size?: 'md' | 'lg' | 'xl', muted?: boolean }>(), { size: 'md', muted: false })

const SIZES = { md: 'size-10 text-sm', lg: 'size-12 text-base', xl: 'size-[60px] text-xl' } as const
</script>

<template>
  <span
    class="grid shrink-0 place-items-center rounded-full border-2 font-bold leading-none"
    :class="[SIZES[size], muted ? 'border-line bg-soft text-g-100' : 'border-g-300/70 bg-g-900 text-g-300']"
    aria-hidden="true"
  >{{ initials }}</span>
</template>
