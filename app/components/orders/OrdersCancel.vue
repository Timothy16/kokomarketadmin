<script setup lang="ts">
/**
 * Cancel an order and refund the customer. Refunds over the approval limit go to Approvals instead.
 * Designed and kept for later: not shown yet (Step in › Cancel order is "Coming soon").
 * TODO: connect API. The Live orders API has no cancel or refund amounts yet: pass them in as `refund`
 * and the cancel call as `cancel` once it exists. "Part of it" (partial refund) is display-only until it's designed.
 */
const props = defineProps<{
  code: string
  /** What goes back: KES to the wallet, and points. */
  refund: { wallet: number, points: number }
  cancel: (reason: string) => Promise<void>
}>()
const open = defineModel<boolean>('open', { default: false })

const { addRequest } = useApprovals()
const { show: toast } = useToast()

const REASONS = [
  { value: 'cant-deliver', label: 'Shop can\'t deliver' },
  { value: 'too-late', label: 'Too late · customer cancelled' },
  { value: 'closed', label: 'Shop closed' },
  { value: 'other', label: 'Other' },
] as const
type Reason = typeof REASONS[number]['value']

// The limit is set in Marketplace settings › Rules ("Refunds that need approval").
const { rules } = useMarketSettings()
const APPROVAL_LIMIT = computed(() => rules.value.refundApprovalKsh)

const reason = ref<Reason | ''>('')
const error = ref('')
const pending = ref(false)

const refund = computed(() => props.refund)
const total = computed(() => refund.value.wallet + refund.value.points / 10)
const needsApproval = computed(() => total.value > APPROVAL_LIMIT.value)

watch(open, (value) => {
  if (!value) return
  reason.value = ''
  error.value = ''
})

async function confirm() {
  if (!reason.value) {
    error.value = 'Choose why the order is cancelled.'
    return
  }
  pending.value = true
  try {
    const why = REASONS.find(option => option.value === reason.value)!.label
    if (needsApproval.value) {
      await addRequest({
        kind: 'refund',
        label: `Refund · Cancel ${props.code}`,
        title: `Cancel and refund · order ${props.code}`,
        description: `${why}. Refund to the customer's KES wallet${refund.value.points ? ' and points' : ''}.`,
        amount: total.value,
      })
      open.value = false
      toast(`Sent to Approvals: refund of ${formatKsh(total.value)} on ${props.code}.`)
      return
    }
    await props.cancel(why)
    open.value = false
    toast(`${props.code} cancelled. ${formatKsh(total.value)} refunded.`)
    await navigateTo('/live-orders')
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Cancel ${code}?`"
    description="The Shop and customer are told straight away. The Shop isn't paid for this order."
    wide
  >
    <template #icon>
      <span
        class="grid size-24 place-items-center rounded-full bg-row-problem"
        aria-hidden="true"
      >
        <span class="grid size-[76px] place-items-center rounded-full bg-danger-bg text-danger-solid">
          <IconX :size="30" />
        </span>
      </span>
    </template>

    <div class="flex flex-col gap-5">
      <fieldset :aria-describedby="error ? 'cancel-reason-error' : undefined">
        <legend class="mb-2.5 text-[15px] font-semibold leading-[normal] text-ink">
          Why
        </legend>
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <BaseRadioCard
            v-for="option in REASONS"
            :key="option.value"
            v-model="reason"
            name="cancel-reason"
            :value="option.value"
            :label="option.label"
            dot
          />
        </div>
        <p
          v-if="error"
          id="cancel-reason-error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ error }}
        </p>
      </fieldset>

      <div>
        <p
          id="refund-label"
          class="mb-2.5 text-[15px] font-semibold leading-[normal] text-ink"
        >
          Refund
        </p>
        <div
          class="grid h-[46px] grid-cols-2 gap-1 rounded-input bg-chip p-1"
          role="group"
          aria-labelledby="refund-label"
        >
          <button
            type="button"
            class="rounded-sm bg-surface text-[15px] font-semibold leading-[normal] text-g-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            aria-pressed="true"
          >
            Full · {{ formatKsh(total) }}
          </button>
          <button
            type="button"
            class="cursor-not-allowed rounded-sm text-[15px] font-medium leading-[normal] text-soft"
            aria-pressed="false"
            aria-disabled="true"
            title="Coming soon"
          >
            Part of it
          </button>
        </div>
      </div>

      <dl class="rounded-input border border-line px-[19px] text-[15px] leading-[normal]">
        <div class="flex items-center justify-between gap-3 py-3">
          <dt class="text-soft">
            KES wallet
          </dt>
          <dd class="font-bold text-ink">
            {{ formatKsh(refund.wallet) }}
          </dd>
        </div>
        <div
          v-if="refund.points"
          class="flex items-center justify-between gap-3 border-t border-line py-3"
        >
          <dt class="text-warning">
            Points back
          </dt>
          <dd class="font-bold text-warning">
            {{ refund.points.toLocaleString('en-KE') }} points
          </dd>
        </div>
      </dl>

      <p class="flex items-start gap-2.5 text-[15px] leading-[1.45] text-soft">
        <IconInfo
          :size="16"
          class="mt-0.5 shrink-0"
        />
        <template v-if="needsApproval">
          Over {{ formatKsh(APPROVAL_LIMIT) }}, so it goes to Approvals first. The order stays live until it's approved.
        </template>
        <template v-else>
          Under {{ formatKsh(APPROVAL_LIMIT) }}, so no approval needed. It will be logged with your name.
        </template>
      </p>
    </div>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1 sm:max-w-[200px]"
        @click="open = false"
      >
        Go back
      </BaseButton>
      <BaseButton
        :variant="needsApproval ? 'primary' : 'destructive'"
        class="flex-1"
        :loading="pending"
        @click="confirm"
      >
        {{ needsApproval ? 'Send for approval' : 'Cancel and refund' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
