<script setup lang="ts">
import type { AdminRole } from '~/composables/useAdmins'

/** `modules`: API module keys. Managers always show "All modules". */
const props = defineProps<{ role: AdminRole, modules: readonly string[] }>()

const labels = computed(() => props.modules.map(key => moduleInfo(key).label))
</script>

<template>
  <BaseTag
    v-if="isManager(role)"
    tone="brand"
  >
    All modules
  </BaseTag>
  <template v-else>
    <BaseTag
      v-for="label in labels"
      :key="label"
    >
      {{ label }}
    </BaseTag>
  </template>
</template>
