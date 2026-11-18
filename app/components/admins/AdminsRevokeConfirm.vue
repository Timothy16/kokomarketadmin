<script setup lang="ts">
/** "Revoke Brian's invite?" before POST /admin/invitations/:id/revoke. */
defineProps<{
  firstName: string
  email: string
  pending: boolean
  /** From the API, e.g. the invite was accepted meanwhile. */
  apiError?: string
}>()
defineEmits<{ confirm: [] }>()

const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Revoke ${firstName}'s invite?`"
    :description="`The link we emailed to ${email} stops working, so ${firstName} can't set a password or log in.`"
    :dismissible="!pending"
  >
    <p
      v-if="apiError"
      class="text-caption text-danger"
      role="alert"
    >
      {{ apiError }}
    </p>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1"
        :disabled="pending"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        variant="destructive"
        class="flex-1"
        :loading="pending"
        @click="$emit('confirm')"
      >
        {{ pending ? 'Revoking…' : 'Revoke invite' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
