<script setup lang="ts">
/** "KM-20512" over the Shop's name. */
defineProps<{ item: { order: string, shop: string } }>()
</script>

<template>
  <span class="block min-w-0 leading-[normal]">
    <span class="block text-ink">{{ item.order }}</span>
    <span class="mt-1 block truncate text-table text-soft">{{ item.shop }}</span>
  </span>
</template>
