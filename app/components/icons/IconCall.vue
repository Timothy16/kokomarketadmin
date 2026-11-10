<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 16 })
</script>

<!-- Phone handset ("Call vendor"). IconPhone is a mobile phone. -->
<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.9"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M5.2 4h3.1l1.6 4-2.1 1.3a10.5 10.5 0 0 0 6.9 6.9l1.3-2.1 4 1.6v3.1a1.7 1.7 0 0 1-1.8 1.7A15.7 15.7 0 0 1 3.5 5.8 1.7 1.7 0 0 1 5.2 4z" />
  </svg>
</template>
