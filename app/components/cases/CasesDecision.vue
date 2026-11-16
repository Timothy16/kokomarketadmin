<script setup lang="ts">
import type { CaseDecision, CaseDetails } from '~/composables/useProblemCases'

/**
 * Decision: full / part / no refund, what each side gets, a note to both, then Close case.
 * No refund closes straight away; a refund opens the refund check first.
 */
const props = defineProps<{ details: CaseDetails }>()

const { split, closeWithoutRefund, byId } = useProblemCases()
// Released from hold = the case amount the Shop's money is held for.
const held = computed(() => byId(props.details.caseId)?.amount ?? props.details.shopPrice)
const { show: toast } = useToast()

const decision = ref<CaseDecision | ''>('')
const note = ref('')
const errors = reactive<{ decision?: string, note?: string }>({})
const pending = ref(false)
const refundOpen = ref(false)

const percent = computed(() => Math.round(props.details.partShare * 100))
const amounts = computed(() => (decision.value ? split(props.details, decision.value) : null))
const wallet = computed(() => `${props.details.wallet.currency} wallet`)

const OPTIONS = computed(() => {
  const part = split(props.details, 'part')
  return [
    { value: 'full' as const, title: 'Full refund to customer', sub: `${formatKsh(props.details.customerPrice)} back. ${props.details.fullNote}` },
    { value: 'part' as const, title: `Part refund · ${percent.value}%`, sub: `${props.details.partReason} Customer gets ${formatKsh(part.customer)}, Shop keeps ${formatKsh(part.shop)}.` },
    { value: 'none' as const, title: 'No refund', sub: 'Release the full amount to the Shop.' },
  ]
})

async function closeCase() {
  errors.decision = decision.value ? undefined : 'Choose a decision.'
  errors.note = note.value.trim() ? undefined : 'Write a note to the customer and the Shop.'
  if (errors.decision || errors.note) return
  if (decision.value !== 'none') {
    refundOpen.value = true
    return
  }
  pending.value = true
  try {
    await closeWithoutRefund(props.details.caseId)
    toast(`${props.details.caseId} closed. The Shop is paid in full.`)
    await navigateTo('/problem-cases?tab=closed')
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <section
    class="flex min-w-0 flex-col rounded-panel border-[1.5px] border-g-500 bg-surface p-5 sm:px-[22px]"
    aria-labelledby="decision-heading"
  >
    <h2
      id="decision-heading"
      class="flex items-center gap-2.5 text-[19px] font-extrabold leading-[normal] tracking-[-0.02em] text-ink"
    >
      <IconScale
        :size="20"
        class="text-g-700"
      />
      Decision
    </h2>

    <fieldset
      class="mt-4"
      :aria-describedby="errors.decision ? 'decision-error' : undefined"
    >
      <legend class="sr-only">
        Decision
      </legend>
      <div class="flex flex-col gap-2.5">
        <label
          v-for="option in OPTIONS"
          :key="option.value"
          class="flex cursor-pointer items-start gap-3 rounded-card border px-4 py-3.5 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-g-500/25"
          :class="decision === option.value ? 'border-[1.5px] border-g-500 bg-g-25' : 'border-line bg-surface hover:bg-g-25'"
        >
          <input
            v-model="decision"
            type="radio"
            name="case-decision"
            :value="option.value"
            class="mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-field bg-surface transition-[border-width,border-color] checked:border-[6px] checked:border-g-500 focus-visible:outline-none"
          >
          <span class="min-w-0 leading-[normal]">
            <span class="block text-base font-bold text-ink">{{ option.title }}</span>
            <span class="mt-1 block text-sm leading-[1.4] text-soft">{{ option.sub }}</span>
          </span>
        </label>
      </div>
      <p
        v-if="errors.decision"
        id="decision-error"
        class="mt-1.5 text-caption text-danger"
        role="alert"
      >
        {{ errors.decision }}
      </p>
    </fieldset>

    <dl
      class="mt-4 rounded-card border border-line px-4 text-[15px] leading-[normal]"
      aria-live="polite"
    >
      <div class="flex items-center justify-between gap-3 border-b border-line py-3">
        <dt class="text-soft">
          Customer gets · {{ wallet }}
        </dt>
        <dd class="font-bold text-success">
          {{ amounts ? formatKsh(amounts.customer) : '—' }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-3 border-b border-line py-3">
        <dt class="text-soft">
          Shop is paid
        </dt>
        <dd class="font-bold text-ink">
          {{ amounts ? formatKsh(amounts.shop) : '—' }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-3 py-3">
        <dt class="text-soft">
          Released from hold
        </dt>
        <dd class="font-bold text-danger">
          {{ formatKsh(held) }}
        </dd>
      </div>
    </dl>

    <div class="mt-4">
      <label
        for="case-note"
        class="mb-2 block text-[15px] font-semibold leading-[normal] text-ink"
      >Note to both <span class="font-normal text-faint">(shown in app and dashboard)</span></label>
      <textarea
        id="case-note"
        v-model="note"
        rows="3"
        maxlength="500"
        class="block w-full resize-none rounded-input border bg-surface px-[14px] py-3 text-base leading-[1.45] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus"
        :class="errors.note ? 'border-danger-solid' : 'border-field'"
        placeholder="What you decided and why"
        :aria-invalid="errors.note ? 'true' : undefined"
        :aria-describedby="errors.note ? 'case-note-error' : undefined"
      />
      <p
        v-if="errors.note"
        id="case-note-error"
        class="mt-1.5 text-caption text-danger"
      >
        {{ errors.note }}
      </p>
    </div>

    <BaseButton
      class="mt-4"
      block
      :loading="pending"
      @click="closeCase"
    >
      Close case
    </BaseButton>

    <CasesRefundModal
      v-if="decision && decision !== 'none'"
      v-model:open="refundOpen"
      :details="details"
      :decision="decision"
    />
  </section>
</template>
