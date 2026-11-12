<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 16 })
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
    <path d="M18.5 5.5l-13 13" />
    <circle
      cx="7"
      cy="7"
      r="2.2"
    />
    <circle
      cx="17"
      cy="17"
      r="2.2"
    />
  </svg>
</template>
