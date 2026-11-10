<script setup lang="ts">
definePageMeta({ adminTitle: 'Approvals' })
useSeoMeta({ title: 'Approvals' })

const { tab, list, waiting, done, dialogOpen, action, current, reason, pending, ask, confirm } = useApprovalsPage()

const tabs = [
  { value: 'waiting' as const, label: 'Waiting' },
  { value: 'done' as const, label: 'Done' },
]
</script>

<template>
  <div class="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_318px]">
    <section aria-labelledby="approvals-heading">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="approvals-heading"
          class="flex items-baseline gap-2 leading-[normal]"
        >
          <span class="text-[22px] font-extrabold tracking-[-0.03em] text-ink">
            {{ tab === 'waiting' ? 'Waiting for approval' : 'Done' }}
          </span>
          <span class="text-[15px] text-soft">{{ tab === 'waiting' ? waiting.length : done.length }}</span>
        </h2>
        <BaseSegmented
          v-model="tab"
          :options="tabs"
          label="Show requests"
        />
      </div>

      <div class="mt-4 flex flex-col gap-3">
        <ApprovalsCard
          v-for="request in list"
          :key="request.id"
          :request="request"
          @approve="ask(request, 'approve')"
          @reject="ask(request, 'reject')"
        />
        <p
          v-if="!list.length"
          class="rounded-panel border border-line bg-surface px-5 py-10 text-center text-body text-soft"
        >
          {{ tab === 'waiting' ? 'Nothing is waiting for approval.' : 'No decisions yet.' }}
        </p>
      </div>
    </section>

    <ApprovalsRules class="xl:self-stretch" />

    <ApprovalsDecide
      v-model:open="dialogOpen"
      v-model:reason="reason"
      :request="current"
      :action="action"
      :pending="pending"
      @confirm="confirm"
    />
  </div>
</template>
