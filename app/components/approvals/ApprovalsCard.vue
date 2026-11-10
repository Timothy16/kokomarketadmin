<script setup lang="ts">
import type { ApprovalKind, ApprovalRequest } from '~/composables/useApprovals'

const props = defineProps<{ request: ApprovalRequest }>()
defineEmits<{ approve: [], reject: [] }>()

const { byUsername } = useAdminLookup()
const asker = computed(() => byUsername(props.request.askedBy))
const decider = computed(() => (props.request.decidedBy ? byUsername(props.request.decidedBy) : undefined))

const ICONS: Record<ApprovalKind, { tile: string }> = {
  refund: { tile: 'bg-danger-bg text-danger-solid' },
  payout: { tile: 'bg-g-50 text-g-700' },
  suspend: { tile: 'bg-warning-bg text-warning' },
  fee: { tile: 'bg-info-bg text-info' },
}
</script>

<template>
  <article
    class="flex flex-col gap-4 rounded-panel border border-line bg-surface p-5 md:flex-row md:items-center md:gap-6 md:py-6"
    :aria-labelledby="`request-${request.id}`"
  >
    <div class="flex min-w-0 flex-1 gap-4">
      <span
        class="grid size-[46px] shrink-0 place-items-center rounded-input md:self-center"
        :class="ICONS[request.kind].tile"
        aria-hidden="true"
      >
        <IconRefresh
          v-if="request.kind === 'refund'"
          :size="22"
        />
        <IconWallet
          v-else-if="request.kind === 'payout'"
          :size="22"
        />
        <IconBan
          v-else-if="request.kind === 'suspend'"
          :size="22"
        />
        <IconSliders
          v-else
          :size="22"
        />
      </span>
      <div class="min-w-0">
        <p class="text-xs font-bold uppercase leading-[normal] tracking-[0.08em] text-faint">
          {{ request.label }}
        </p>
        <h3
          :id="`request-${request.id}`"
          class="mt-1.5 text-[17px] font-bold leading-[1.25] text-ink"
        >
          {{ request.title }}
        </h3>
        <p class="mt-1.5 max-w-[420px] text-[15px] leading-[1.35] text-soft">
          {{ request.description }}
        </p>
        <p class="mt-3 flex items-center gap-2 text-sm leading-[normal] text-soft">
          <AdminAvatar
            v-if="asker"
            :name="asker.firstName"
            :src="asker.avatar"
            :tone="asker.tone"
            size="xs"
          />
          Asked by {{ asker ? fullName(asker) : request.askedBy }} · {{ formatAgo(request.askedAt) }}
        </p>
        <template v-if="request.status !== 'waiting' && request.decidedAt">
          <p class="mt-1.5 text-sm leading-[normal] text-soft">
            {{ request.status === 'approved' ? 'Approved' : 'Rejected' }} by
            {{ decider ? fullName(decider) : request.decidedBy }} · {{ formatAgo(request.decidedAt) }}
          </p>
          <p
            v-if="request.reason"
            class="mt-1.5 text-sm leading-[1.4] text-ink"
          >
            “{{ request.reason }}”
          </p>
        </template>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2 border-t border-line pt-4 md:shrink-0 md:flex-nowrap md:border-0 md:pt-0">
      <p class="w-full text-[24px] font-extrabold leading-[normal] tracking-[-0.03em] text-ink md:mr-3 md:w-auto">
        <template v-if="request.amount !== null">
          {{ formatKsh(request.amount) }}
        </template>
        <template v-else>
          <span aria-hidden="true">—</span><span class="sr-only">No amount</span>
        </template>
      </p>
      <template v-if="request.status === 'waiting'">
        <button
          type="button"
          class="h-[42px] flex-1 rounded-input border-[1.5px] border-field bg-surface px-[22px] md:flex-none text-[15px] font-bold leading-[normal] text-soft transition-colors hover:bg-chip hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
          :aria-label="`Reject: ${request.title}`"
          @click="$emit('reject')"
        >
          Reject
        </button>
        <BaseButton
          size="md"
          class="flex-1 px-6 text-[15px] md:flex-none"
          :aria-label="`Approve: ${request.title}`"
          @click="$emit('approve')"
        >
          Approve
        </BaseButton>
      </template>
      <BaseTag
        v-else
        :tone="request.status === 'approved' ? 'success' : 'danger'"
      >
        {{ request.status === 'approved' ? 'Approved' : 'Rejected' }}
      </BaseTag>
    </div>
  </article>
</template>
