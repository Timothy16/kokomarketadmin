<script setup lang="ts">
import type { Delivery } from '~/composables/useRiders'

/** Row buttons for a delivery: Assign rider (green), call Rider / Shop (display only), Open the ride. */
defineProps<{
  delivery: Delivery
  actions: readonly ('assign' | 'shop' | 'rider' | 'open')[]
  /** Phones: buttons share the row. */
  stretch?: boolean
}>()
defineEmits<{ assign: [] }>()
</script>

<template>
  <div
    class="flex gap-2"
    :class="stretch ? '' : 'justify-end'"
  >
    <template
      v-for="action in actions"
      :key="action"
    >
      <BaseButton
        v-if="action === 'assign'"
        size="sm"
        class="whitespace-nowrap"
        :class="stretch ? 'flex-1' : ''"
        @click="$emit('assign')"
      >
        <IconPlus :size="16" />
        Assign rider
      </BaseButton>
      <!-- TODO: connect API. Calling is display only for now. -->
      <BaseButton
        v-else-if="action === 'shop' || action === 'rider'"
        variant="secondary"
        size="sm"
        :class="stretch ? 'flex-1' : ''"
        :aria-label="`Call the ${action} for ${delivery.order}`"
      >
        <IconCall :size="15" />
        {{ action === 'shop' ? 'Shop' : 'Rider' }}
      </BaseButton>
      <BaseButton
        v-else
        variant="secondary"
        size="sm"
        :class="stretch ? 'flex-1' : ''"
        :to="`/riders/rides/${delivery.order}`"
        :aria-label="`Open ride ${delivery.order}`"
      >
        <IconArrowRight :size="15" />
        Open
      </BaseButton>
    </template>
  </div>
</template>
