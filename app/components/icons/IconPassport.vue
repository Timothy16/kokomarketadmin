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
    <rect
      x="5"
      y="3"
      width="14"
      height="18"
      rx="2.5"
    />
    <circle
      cx="12"
      cy="10.5"
      r="3"
    />
    <path d="M9 17h6" />
  </svg>
</template>
