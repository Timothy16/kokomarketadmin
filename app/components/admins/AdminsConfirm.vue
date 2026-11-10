<script setup lang="ts">
/** "Reset Brian's password?" / "Deactivate Brian?" before the action runs. */
const props = defineProps<{ kind: 'reset' | 'deactivate', firstName: string, pending: boolean }>()
defineEmits<{ confirm: [] }>()

const open = defineModel<boolean>('open', { default: false })

const copy = computed(() => {
  const name = props.firstName
  return props.kind === 'reset'
    ? {
        title: `Reset ${name}'s password?`,
        description: `${name}'s current password stops working straight away. You'll get a new temporary password to send to ${name}.`,
        action: 'Reset password',
      }
    : {
        title: `Deactivate ${name}?`,
        description: `${name} won't be able to log in. You can reactivate ${name} at any time from Admin management.`,
        action: 'Deactivate',
      }
})
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="copy.title"
    :description="copy.description"
  >
    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        :variant="kind === 'deactivate' ? 'destructive' : 'primary'"
        class="flex-1"
        :loading="pending"
        @click="$emit('confirm')"
      >
        {{ copy.action }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
