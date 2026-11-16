<script setup lang="ts">
import type { RefundRequest } from '~/composables/usePayments'

/**
 * One refund request: amount and rate, where it goes (where they paid from), the checks,
 * then the transfer reference. "Mark as paid" needs the reference; "Reject" leaves the money
 * in the customer's market wallet.
 */
const props = defineProps<{ requestId: string | null }>()
const open = defineModel<boolean>('open', { default: false })

const { requestById, markPaid, reject } = usePayments()
const { rules } = useMarketSettings()
const { show: toast } = useToast()

// Keep showing the last request while the drawer slides closed.
const shownId = ref<string | null>(null)
watch(() => props.requestId, (id) => {
  if (id) shownId.value = id
}, { immediate: true })
const request = computed<RefundRequest | undefined>(() => (shownId.value ? requestById(shownId.value) : undefined))

const reference = ref('')
const error = ref('')
const pending = ref<'paid' | 'reject' | null>(null)
watch(open, (value) => {
  if (!value) return
  reference.value = ''
  error.value = ''
}, { immediate: true })

const sendAmount = computed(() => request.value?.theyGet ?? '')

async function paid() {
  if (!request.value) return
  if (!reference.value.trim()) {
    error.value = 'Enter the transfer reference from the bank or wallet.'
    return
  }
  pending.value = 'paid'
  const { id, theyGet, customer } = request.value
  try {
    await markPaid(id, reference.value.trim())
    open.value = false
    toast(`${id} marked as paid. ${customer} gets ${theyGet}.`)
  }
  finally {
    pending.value = null
  }
}

async function rejectRequest() {
  if (!request.value) return
  pending.value = 'reject'
  const { id, amount } = request.value
  try {
    await reject(id)
    open.value = false
    toast(`${id} rejected. ${formatKsh(amount)} stays in the customer's market wallet.`)
  }
  finally {
    pending.value = null
  }
}
</script>

<template>
  <BaseDrawer v-model:open="open">
    <template #header="{ titleId }">
      <div
        v-if="request"
        class="flex items-start justify-between gap-3"
      >
        <div class="min-w-0">
          <h2
            :id="titleId"
            class="text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[26px] sm:leading-[1.2]"
          >
            {{ request.id }} · {{ request.customer }}
          </h2>
          <p class="mt-1 text-[15px] leading-[1.4] text-soft">
            Asked {{ request.asked }} · order <span class="whitespace-nowrap">{{ request.order }}</span>
          </p>
        </div>
        <BaseTag
          :tone="REQUEST_STATUS[request.status].tone"
          class="mt-1.5"
        >
          {{ REQUEST_STATUS[request.status].label }}
        </BaseTag>
      </div>
    </template>

    <div
      v-if="request"
      class="flex flex-col gap-3"
    >
      <section
        class="rounded-card border border-line p-4"
        aria-labelledby="refund-amount"
      >
        <h3
          id="refund-amount"
          class="text-xs font-bold uppercase leading-[normal] tracking-[0.08em] text-faint"
        >
          Amount
        </h3>
        <div class="mt-3 grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-3">
          <div class="rounded-input bg-table-head px-3 py-2.5 leading-[normal]">
            <p class="text-[13px] text-soft">
              From market wallet
            </p>
            <p class="mt-1 text-xl font-extrabold tracking-[-0.02em] text-ink">
              {{ formatKsh(request.amount) }}
            </p>
          </div>
          <IconArrowRight
            :size="16"
            class="mx-auto rotate-90 text-soft sm:rotate-0"
          />
          <div class="rounded-input bg-table-head px-3 py-2.5 leading-[normal]">
            <p class="text-[13px] text-soft">
              {{ request.sendLabel }}
            </p>
            <p class="mt-1 text-xl font-extrabold tracking-[-0.02em] text-success">
              {{ sendAmount }}
            </p>
          </div>
        </div>
      </section>

      <section
        class="rounded-card border border-line p-4"
        aria-labelledby="refund-send-to"
      >
        <h3
          id="refund-send-to"
          class="text-xs font-bold uppercase leading-[normal] tracking-[0.08em] text-faint"
        >
          Send to · where they paid from
        </h3>
        <dl class="mt-3 rounded-input border border-line px-3.5 text-[15px] leading-[normal]">
          <div
            v-for="row in request.sendTo"
            :key="row.label"
            class="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-0"
          >
            <dt class="shrink-0 text-soft">
              {{ row.label }}
            </dt>
            <dd class="text-right font-bold text-ink">
              {{ row.value }}
            </dd>
          </div>
        </dl>
      </section>

      <section
        class="rounded-card border border-line p-4"
        aria-labelledby="refund-checks"
      >
        <h3
          id="refund-checks"
          class="text-xs font-bold uppercase leading-[normal] tracking-[0.08em] text-faint"
        >
          Checks
        </h3>
        <ul class="mt-3 flex flex-col gap-3 text-[15px] leading-[1.35] text-ink">
          <li
            v-for="check in request.checks"
            :key="check"
            class="flex items-start gap-2.5"
          >
            <IconCheckCircleSolid
              :size="20"
              class="shrink-0 text-g-500"
            />
            {{ check }}
          </li>
        </ul>
      </section>

      <BaseInput
        v-if="request.status === 'to-pay'"
        id="transfer-reference"
        v-model="reference"
        class="mt-1"
        label="Transfer reference"
        placeholder="e.g. GTB-2611-88431"
        autocomplete="off"
        :error="error"
      />
      <p
        v-else-if="request.status === 'needs-approval'"
        class="flex items-start gap-2.5 rounded-card border border-warning-line bg-warning-bg px-4 py-3 text-sm leading-[1.5] text-ink"
      >
        <IconInfo
          :size="16"
          class="mt-0.5 shrink-0 text-warning"
        />
        <span>Over {{ formatKsh(rules.refundApprovalKsh) }}, so this waits in <strong class="font-bold">Approvals</strong>. Pay it once it's signed off.</span>
      </p>
      <dl
        v-else-if="request.reference"
        class="flex items-center justify-between gap-3 rounded-card border border-line px-4 py-3 text-[15px] leading-[normal]"
      >
        <dt class="text-soft">
          Transfer reference
        </dt>
        <dd class="font-bold text-ink">
          {{ request.reference }}
        </dd>
      </dl>
    </div>

    <template
      v-if="request?.status === 'to-pay'"
      #footer
    >
      <BaseButton
        variant="secondary"
        class="flex-1 sm:max-w-[140px]"
        :loading="pending === 'reject'"
        :disabled="pending === 'paid'"
        @click="rejectRequest"
      >
        Reject
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending === 'paid'"
        :disabled="pending === 'reject'"
        @click="paid"
      >
        Mark as paid
      </BaseButton>
    </template>
  </BaseDrawer>
</template>
