<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 18 })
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
      cx="7.5"
      cy="16.5"
      r="3.5"
    /><path d="M10 14l9-9" /><path d="M16 8l2.5 2.5M13.5 10.5l2 2" />
  </svg>
</template>
