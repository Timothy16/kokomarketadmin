<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 20 })
</script>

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
    <path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7" /><path d="M4 4.5v4.2h4.2" /><path d="M12 8v4.3l3 1.8" />
  </svg>
</template>
