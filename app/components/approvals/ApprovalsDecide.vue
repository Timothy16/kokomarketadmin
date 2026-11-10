<script setup lang="ts">
import type { ApprovalRequest } from '~/composables/useApprovals'

/** Confirm before approving; rejecting asks for an optional reason the asker will see. */
const props = defineProps<{ request: ApprovalRequest | null, action: 'approve' | 'reject', pending: boolean }>()
defineEmits<{ confirm: [] }>()

const open = defineModel<boolean>('open', { default: false })
const reason = defineModel<string>('reason', { default: '' })

const { byUsername } = useAdminLookup()
const askerName = computed(() => (props.request ? byUsername(props.request.askedBy)?.firstName ?? 'The asker' : ''))
const amount = computed(() => (props.request?.amount != null ? ` · ${formatKsh(props.request.amount)}` : ''))
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="action === 'approve' ? 'Approve this request?' : 'Reject this request?'"
    :description="request ? `${request.title}${amount}` : ''"
  >
    <div
      v-if="action === 'reject'"
      role="group"
    >
      <label
        for="reject-reason"
        class="mb-[7px] flex items-center gap-2 text-label leading-[normal] text-ink"
      >
        Reason
        <BaseTag size="sm">Optional</BaseTag>
      </label>
      <textarea
        id="reject-reason"
        v-model="reason"
        rows="3"
        maxlength="300"
        aria-describedby="reject-reason-hint"
        class="block w-full resize-none rounded-input border border-field bg-surface px-[14px] py-3 text-base leading-[1.45] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15.5px]"
        placeholder="e.g. Vendor photos show the order was fine."
      />
      <p
        id="reject-reason-hint"
        class="mt-1.5 text-caption text-soft"
      >
        {{ askerName }} sees this.
      </p>
    </div>
    <p
      v-else
      class="text-body text-soft"
    >
      {{ askerName }} will see that you approved it. This is recorded in the activity log.
    </p>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        :variant="action === 'approve' ? 'primary' : 'destructive'"
        class="flex-1"
        :loading="pending"
        @click="$emit('confirm')"
      >
        {{ action === 'approve' ? 'Approve' : 'Reject' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
