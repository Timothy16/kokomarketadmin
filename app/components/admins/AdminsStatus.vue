<script setup lang="ts">
import type { AdminAccountStatus } from '~/composables/useAdminUsers'

defineProps<{ status: AdminAccountStatus }>()

const STATUS = {
  'active': { label: 'Active', dot: 'bg-success', text: 'text-ink' },
  'invite-sent': { label: 'Invite sent', dot: 'bg-warning-solid', text: 'text-ink' },
  'invite-expired': { label: 'Invite expired', dot: 'bg-danger-solid', text: 'text-ink' },
  'invite-revoked': { label: 'Invite revoked', dot: 'bg-faint', text: 'text-soft' },
  'deactivated': { label: 'Deactivated', dot: 'bg-faint', text: 'text-soft' },
} as const
</script>

<template>
  <span
    class="inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold leading-[normal]"
    :class="STATUS[status].text"
  >
    <span
      class="size-2 shrink-0 rounded-full"
      :class="STATUS[status].dot"
      aria-hidden="true"
    />
    {{ STATUS[status].label }}
  </span>
</template>
