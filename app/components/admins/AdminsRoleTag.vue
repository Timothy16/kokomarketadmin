<script setup lang="ts">
import type { AdminRole } from '~/composables/useAdmins'

defineProps<{ role: AdminRole }>()
</script>

<template>
  <BaseTag
    v-if="role === 'super-admin'"
    tone="gold"
  >
    <IconCrown :size="13" />
    {{ ROLE_LABELS[role] }}
  </BaseTag>
  <BaseTag
    v-else
    :tone="role === 'operations-manager' ? 'brand' : 'neutral'"
  >
    {{ ROLE_LABELS[role] }}
  </BaseTag>
</template>
