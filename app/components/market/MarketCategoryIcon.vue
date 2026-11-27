<script setup lang="ts">
import type { CategoryIcon } from '~/composables/useMarketCategories'

defineProps<{ icon: CategoryIcon, live: boolean }>()
</script>

<template>
  <span
    class="grid size-11 shrink-0 place-items-center rounded-full"
    :class="live ? 'bg-g-50 text-g-700' : 'bg-chip text-soft'"
    aria-hidden="true"
  >
    <IconUtensils
      v-if="icon === 'restaurants'"
      :size="19"
    />
    <IconBasket
      v-else-if="icon === 'groceries'"
      :size="19"
    />
    <IconBottle
      v-else-if="icon === 'liquor'"
      :size="19"
    />
    <IconShoppingBag
      v-else-if="icon === 'shopping'"
      :size="19"
    />
    <IconSparkle
      v-else-if="icon === 'lifestyle'"
      :size="19"
    />
    <IconPlane
      v-else-if="icon === 'travel'"
      :size="19"
    />
    <IconPassport
      v-else-if="icon === 'visa'"
      :size="19"
    />
    <IconTag
      v-else
      :size="19"
    />
  </span>
</template>
