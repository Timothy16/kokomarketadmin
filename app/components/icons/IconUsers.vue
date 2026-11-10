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
    <circle
      cx="9.5"
      cy="8.5"
      r="3.5"
    /><path d="M3.5 19.5a6 6 0 0 1 12 0" /><path d="M15.5 5.3a3.5 3.5 0 0 1 0 6.4" /><path d="M18 14.6a6 6 0 0 1 2.5 4.9" />
  </svg>
</template>
