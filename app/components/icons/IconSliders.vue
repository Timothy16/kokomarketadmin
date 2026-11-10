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
    <path d="M4 7h4M12 7h8M4 12h10M18 12h2M4 17h6M14 17h6" /><circle
      cx="10"
      cy="7"
      r="2"
    /><circle
      cx="16"
      cy="12"
      r="2"
    /><circle
      cx="12"
      cy="17"
      r="2"
    />
  </svg>
</template>
