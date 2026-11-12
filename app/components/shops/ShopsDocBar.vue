<script setup lang="ts">
import type { ShopDocument } from '~/composables/useShops'

/** One segment per required document: green = checked, red = rejected, grey = not checked yet. */
const props = defineProps<{ documents: readonly ShopDocument[] }>()
const required = computed(() => props.documents.filter(doc => doc.required))
const summary = computed(() => {
  const ok = required.value.filter(doc => doc.state === 'ok').length
  const rejected = required.value.filter(doc => doc.state === 'rejected').length
  return `${ok} of ${required.value.length} checked${rejected ? `, ${rejected} rejected` : ''}`
})
</script>

<template>
  <span
    class="flex gap-1.5"
    role="img"
    :aria-label="summary"
  >
    <span
      v-for="doc in required"
      :key="doc.id"
      class="h-1.5 w-[30px] rounded-full"
      :class="doc.state === 'ok' ? 'bg-g-500' : doc.state === 'rejected' ? 'bg-danger-solid' : 'bg-line'"
    />
  </span>
</template>
