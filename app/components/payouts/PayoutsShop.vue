<script setup lang="ts">
import type { PayoutShop } from '~/composables/usePayouts'

/** Shop logo, name and a second line (landmark or brand). */
defineProps<{ shop: PayoutShop, sub: string }>()
</script>

<template>
  <span class="flex min-w-0 items-center gap-3">
    <ShopsLogo
      :logo="shop.logo"
      size="md"
    />
    <span class="min-w-0 leading-[normal]">
      <span class="block truncate text-[15px] font-bold text-ink">{{ shop.name }}</span>
      <span class="mt-1 block truncate text-table text-soft">{{ sub }}</span>
    </span>
  </span>
</template>
