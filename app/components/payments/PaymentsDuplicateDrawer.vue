<script setup lang="ts">
/**
 * Paid twice: the two card charges, what we'll do, and the log.
 * "Refund extra" sends the second charge to the customer's wallet and closes the support request.
 */
const open = defineModel<boolean>('open', { default: false })

const { paymentByOrder, refundExtra, notDuplicate } = usePayments()
const { show: toast } = useToast()
const payment = computed(() => paymentByOrder(DUPLICATE.order))
const settled = computed(() => payment.value?.status !== 'twice')
const pending = ref<'refund' | 'not' | null>(null)

async function refund() {
  pending.value = 'refund'
  try {
    await refundExtra()
    open.value = false
    toast(`${formatKsh(DUPLICATE.extra)} refunded to ${DUPLICATE.wallet}. ${DUPLICATE.supportRequest} is closed.`)
  }
  finally {
    pending.value = null
  }
}

async function markNotDuplicate() {
  pending.value = 'not'
  try {
    await notDuplicate()
    open.value = false
    toast(`${DUPLICATE.order} marked as not a duplicate.`)
  }
  finally {
    pending.value = null
  }
}
</script>

<template>
  <BaseDrawer v-model:open="open">
    <template #header="{ titleId }">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <h2
            :id="titleId"
            class="text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-h2 sm:leading-[1.2]"
          >
            Paid twice · <span class="whitespace-nowrap">{{ DUPLICATE.order }}</span>
          </h2>
          <p class="mt-1.5 text-[15px] leading-[1.4] text-soft">
            {{ DUPLICATE.sub }}
          </p>
        </div>
        <BaseTag
          :tone="settled ? 'success' : 'duplicate'"
          size="lg"
          class="mt-1.5"
        >
          {{ settled ? payment?.settled : 'Paid twice' }}
        </BaseTag>
      </div>
    </template>

    <h3 class="text-xs font-bold uppercase leading-[normal] tracking-[0.08em] text-faint">
      Charges from the card partner
    </h3>
    <ul class="mt-3 overflow-hidden rounded-card border border-line">
      <li
        v-for="charge in DUPLICATE.charges"
        :key="charge.time"
        class="flex items-center justify-between gap-3 px-4 py-3.5 leading-[normal] first:border-b first:border-line"
        :class="charge.used ? '' : 'bg-duplicate-bg/50'"
      >
        <div class="min-w-0">
          <p class="text-base font-bold text-ink">
            {{ formatKsh(charge.amount) }} · {{ charge.time }}
          </p>
          <p class="mt-1.5 text-sm text-soft">
            {{ charge.ref }}
          </p>
        </div>
        <BaseTag
          v-if="charge.used"
          tone="success"
          size="lg"
        >
          <IconCheck :size="12" />
          Used
        </BaseTag>
        <BaseTag
          v-else
          tone="duplicate"
          size="lg"
        >
          Extra
        </BaseTag>
      </li>
    </ul>

    <p class="mt-4 flex items-start gap-3 rounded-card bg-g-50 px-4 py-3.5 text-[15px] leading-[1.45] text-ink">
      <IconInfo
        :size="18"
        class="mt-0.5 shrink-0 text-g-700"
      />
      <span>The customer double-tapped Pay. The order and the Shop are fine. Only the <strong class="font-bold">extra charge</strong> needs to go back.</span>
    </p>

    <h3 class="mt-5 text-xs font-bold uppercase leading-[normal] tracking-[0.08em] text-faint">
      What we'll do
    </h3>
    <dl class="mt-3 rounded-card border border-line px-4 text-[15px] leading-[normal]">
      <div class="flex items-center justify-between gap-3 border-b border-line py-3">
        <dt class="text-soft">
          Refund the extra charge
        </dt>
        <dd class="font-bold text-ink">
          {{ formatKsh(DUPLICATE.extra) }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-3 border-b border-line py-3">
        <dt class="text-soft">
          Goes to
        </dt>
        <dd class="text-right font-bold text-success">
          {{ DUPLICATE.wallet }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-3 py-3">
        <dt class="text-soft">
          Support request
        </dt>
        <dd class="text-right font-bold text-ink">
          {{ DUPLICATE.supportRequest }} · will close
        </dd>
      </div>
    </dl>

    <h3 class="mt-5 text-xs font-bold uppercase leading-[normal] tracking-[0.08em] text-faint">
      Log
    </h3>
    <ol class="mt-3 flex flex-col gap-1.5 text-sm leading-[1.5] text-soft">
      <li
        v-for="entry in DUPLICATE.log"
        :key="entry.time"
      >
        <strong class="font-bold text-ink">{{ entry.time }}</strong> {{ entry.text }}
      </li>
    </ol>

    <template
      v-if="!settled"
      #footer
    >
      <BaseButton
        variant="secondary"
        class="flex-1 sm:max-w-[176px]"
        :loading="pending === 'not'"
        :disabled="pending === 'refund'"
        @click="markNotDuplicate"
      >
        Not a duplicate
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending === 'refund'"
        :disabled="pending === 'not'"
        @click="refund"
      >
        Refund extra<span class="hidden sm:inline">{{ formatKsh(DUPLICATE.extra) }}</span>
      </BaseButton>
    </template>
  </BaseDrawer>
</template>
