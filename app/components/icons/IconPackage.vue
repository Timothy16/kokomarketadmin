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
    <path d="M12 3.5l7.5 4v9L12 20.5l-7.5-4v-9z" />
    <path d="M4.5 7.5L12 11.5l7.5-4" />
    <path d="M12 11.5v9" />
  </svg>
</template>
