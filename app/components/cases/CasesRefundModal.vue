<script setup lang="ts">
import type { CaseDetails } from '~/composables/useProblemCases'

/**
 * The refund check before closing: pick what to refund, see where it goes. Over the refund
 * approval limit (Marketplace settings → Rules) it goes to Approvals instead of paying now.
 */
const props = defineProps<{ details: CaseDetails, decision: 'full' | 'part' }>()
const open = defineModel<boolean>('open', { default: false })

const { byId, refundAndClose, sendRefundForApproval } = useProblemCases()
const { rules } = useMarketSettings()
const { show: toast } = useToast()

const picked = ref<string[]>([])
const pending = ref(false)
watch(open, (value) => {
  if (value) picked.value = props.details.lines.map(line => line.id)
}, { immediate: true })

const share = computed(() => (props.decision === 'part' ? props.details.partShare : 1))
const lineAmount = (amount: number) => Math.round(amount * share.value)
const total = computed(() => props.details.lines
  .filter(line => picked.value.includes(line.id))
  .reduce((sum, line) => sum + lineAmount(line.amount), 0))
const needsApproval = computed(() => total.value > rules.value.refundApprovalKsh)

const walletLabel = computed(() => `${props.details.wallet.currency} wallet`)
const walletAmount = computed(() => props.details.wallet.currency === 'NGN'
  ? `₦${Math.round(total.value * props.details.wallet.rate).toLocaleString('en-NG')}`
  : formatKsh(total.value))

function toggle(id: string, value: boolean) {
  picked.value = value ? [...picked.value, id] : picked.value.filter(item => item !== id)
}

async function confirm() {
  if (!total.value) return
  pending.value = true
  const caseId = props.details.caseId
  try {
    if (needsApproval.value) {
      const problem = byId(caseId)
      const note = `${problem?.shopSays === 'agrees' ? 'Shop agrees' : 'Shop disagrees'} · ${props.decision === 'full' ? 'full refund' : `${Math.round(share.value * 100)}% refund`}`
      await sendRefundForApproval(caseId, total.value, note)
      open.value = false
      toast(`Refund of ${formatKsh(total.value)} sent for approval.`)
      await navigateTo('/problem-cases?tab=approval')
    }
    else {
      await refundAndClose(caseId, walletLabel.value)
      open.value = false
      toast(`${formatKsh(total.value)} refunded to the ${walletLabel.value}. ${caseId} is closed.`)
      await navigateTo('/problem-cases?tab=closed')
    }
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Refund ${formatKsh(total)} on ${details.caseId}?`"
    :description="`${details.summary} Pick what to refund.`"
    wide
  >
    <ul class="rounded-card border border-line px-4">
      <li
        v-for="line in details.lines"
        :key="line.id"
      >
        <label class="flex cursor-pointer items-center gap-3 border-b border-line py-3">
          <CasesPhoto
            v-if="line.image"
            :src="line.image"
            :alt="line.name"
            size="sm"
          />
          <span class="min-w-0 flex-1 leading-[normal]">
            <span class="block text-[15px] text-ink">{{ line.name }}</span>
            <span class="mt-1 block truncate text-table text-soft">{{ line.sub }}{{ share < 1 ? ` · ${Math.round(share * 100)}%` : '' }}</span>
          </span>
          <span class="whitespace-nowrap text-[15px] font-bold text-ink">{{ formatKsh(lineAmount(line.amount)) }}</span>
          <AdminCheck
            :model-value="picked.includes(line.id)"
            :label="`Refund ${line.name}`"
            @update:model-value="toggle(line.id, $event)"
          />
        </label>
      </li>
    </ul>

    <dl class="mt-4 rounded-card border border-line px-4 text-[15px] leading-[normal]">
      <div class="flex items-center justify-between gap-3 border-b border-line py-3">
        <dt class="text-soft">
          Paid with
        </dt>
        <dd class="text-right font-semibold text-ink">
          {{ details.paidWith }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-3 py-3">
        <dt class="text-soft">
          Refund goes to
        </dt>
        <dd class="text-right font-bold text-success">
          {{ walletLabel }} · {{ walletAmount }}
        </dd>
      </div>
    </dl>

    <p
      v-if="needsApproval"
      class="mt-4 flex items-start gap-2.5 rounded-card border border-warning-line bg-warning-bg px-4 py-3 text-sm leading-[1.5] text-ink"
    >
      <IconInfo
        :size="16"
        class="mt-0.5 shrink-0 text-warning"
      />
      <span>Over {{ formatKsh(rules.refundApprovalKsh) }}, so this goes to <strong class="font-bold">Approvals</strong>. The customer sees "Refund approved, processing" once it's signed off.</span>
    </p>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1 sm:max-w-[200px]"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending"
        :disabled="!total"
        @click="confirm"
      >
        {{ needsApproval ? 'Send for approval' : 'Refund and close' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
