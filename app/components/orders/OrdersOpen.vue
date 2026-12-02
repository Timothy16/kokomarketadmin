<script setup lang="ts">
/** "→ Open" row action (34 high): goes to the order page. */
defineProps<{ id: string, code: string }>()
</script>

<template>
  <NuxtLink
    :to="`${LIVE_ORDERS_PATH}/${id}`"
    class="flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-row bg-g-50 px-2.5 text-[13.5px] font-bold leading-[normal] text-g-700 transition-colors hover:bg-g-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
    :aria-label="`Open order ${code}`"
  >
    <IconArrowRight :size="14" />
    Open
  </NuxtLink>
</template>
