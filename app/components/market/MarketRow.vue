<script setup lang="ts">
/** One setting: title + explanation on the left, its control on the right. `labelId` labels the control. */
defineProps<{ labelId: string, title: string, sub?: string }>()
</script>

<template>
  <div class="flex items-center gap-4 border-b border-line py-4 last:border-0">
    <div class="min-w-0 flex-1">
      <p
        :id="labelId"
        class="text-base font-bold leading-[1.3] text-ink"
      >
        {{ title }}
      </p>
      <p
        v-if="sub"
        class="mt-1 text-sm leading-[1.45] text-soft"
      >
        {{ sub }}
      </p>
    </div>
    <slot />
  </div>
</template>
