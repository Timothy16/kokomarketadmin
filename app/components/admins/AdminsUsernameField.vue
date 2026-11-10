<script setup lang="ts">
/** "Username (made for you)": read-only, made from the first and last name. */
defineProps<{ username: string }>()
</script>

<template>
  <div>
    <p
      id="admin-username-label"
      class="mb-[7px] text-label leading-[normal] text-ink"
    >
      Username <span class="font-normal text-faint">(made for you)</span>
    </p>
    <p
      class="flex h-12 items-center gap-2 rounded-input border border-field bg-table-head px-[14px] text-base leading-[normal] sm:text-[15.5px]"
      aria-labelledby="admin-username-label"
      aria-live="polite"
    >
      <template v-if="username">
        <span class="truncate text-ink">{{ username }}</span>
        <IconCheckCircleSolid
          :size="18"
          class="shrink-0 text-g-500"
        />
      </template>
      <span
        v-else
        class="text-placeholder"
      >first.last</span>
    </p>
  </div>
</template>
