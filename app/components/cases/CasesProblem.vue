<script setup lang="ts">
/** "Wrong order" over "Got someone else's order". `prefix` adds the case number (phone cards). */
defineProps<{ item: { problem: string, detail: string }, prefix?: string }>()
</script>

<template>
  <span class="block min-w-0 leading-[normal]">
    <span class="block font-bold text-ink">{{ prefix ? `${prefix} · ` : '' }}{{ item.problem }}</span>
    <span class="mt-1 block text-table leading-[1.35] text-soft">{{ item.detail }}</span>
  </span>
</template>
