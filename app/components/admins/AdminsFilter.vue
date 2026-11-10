<script setup lang="ts">
import type { AdminFilter } from '~/composables/useAdminManagement'

const model = defineModel<AdminFilter>({ required: true })
</script>

<!-- All / Active / Deactivated: toggle buttons (aria-pressed). -->
<template>
  <div
    class="flex h-[38px] items-center gap-1 rounded-input border border-line bg-surface p-[3px]"
    role="group"
    aria-label="Show admins"
  >
    <button
      v-for="option in ADMIN_FILTERS"
      :key="option.value"
      type="button"
      class="h-full flex-1 rounded-sm px-3.5 text-[15px] leading-[normal] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:flex-none"
      :class="model === option.value ? 'bg-g-50 font-bold text-g-700' : 'font-medium text-soft hover:text-ink'"
      :aria-pressed="model === option.value"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
