<script setup lang="ts">
import type { AdminRole, ModuleId } from '~/composables/useAdmins'

const props = defineProps<{ role: AdminRole, modules: readonly ModuleId[] }>()

const labels = computed(() => ADMIN_MODULES.filter(module => props.modules.includes(module.id)).map(module => module.label))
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
