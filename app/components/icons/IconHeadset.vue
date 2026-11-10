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
    <path d="M4.5 15v-3a7.5 7.5 0 0 1 15 0v3" /><rect
      x="3.5"
      y="13.5"
      width="4"
      height="6"
      rx="1.6"
    /><rect
      x="16.5"
      y="13.5"
      width="4"
      height="6"
      rx="1.6"
    />
  </svg>
</template>
