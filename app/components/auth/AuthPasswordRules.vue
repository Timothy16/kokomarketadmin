<script setup lang="ts">
import type { PasswordRule } from '~/composables/useSetPasswordForm'

defineProps<{ id: string, rules: PasswordRule[] }>()
</script>

<template>
  <ul
    :id="id"
    class="grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2"
  >
    <li
      v-for="rule in rules"
      :key="rule.id"
      class="flex items-center gap-2 text-caption leading-[normal] text-soft"
    >
      <span
        class="grid size-4 shrink-0 place-items-center rounded-full text-white transition-colors duration-150"
        :class="rule.met ? 'bg-g-500' : 'bg-field'"
        aria-hidden="true"
      >
        <IconCheck :size="10" />
      </span>
      {{ rule.label }}<span class="sr-only">{{ rule.met ? ': done' : ': not yet' }}</span>
    </li>
  </ul>
</template>
