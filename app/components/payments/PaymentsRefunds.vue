<script setup lang="ts">
import type { RefundsView } from '~/composables/usePayments'

/** Refunds: how refunds work, then Refund requests / Market wallet credits / Done (kept in ?view=). */
const { openRequests, doneRequests } = usePayments()
const { rules } = useMarketSettings()

const VIEWS: RefundsView[] = ['requests', 'credits', 'done']
const route = useRoute()
const router = useRouter()
const view = computed<RefundsView>({
  get: () => (VIEWS.includes(route.query.view as RefundsView) ? route.query.view as RefundsView : 'requests'),
  set: value => router.replace({ query: { ...route.query, view: value === 'requests' ? undefined : value } }),
})
const views = computed(() => [
  { value: 'requests' as const, label: 'Refund requests', count: openRequests.value.length },
  { value: 'credits' as const, label: 'Market wallet credits' },
  { value: 'done' as const, label: 'Done' },
])

const RULES = [
  { icon: 'wallet', tone: 'bg-g-50 text-g-700', title: 'Market wallet · automatic', text: 'Cancellations and removed items. Instant, no one needs to act. KSh 4,180 today.' },
  { icon: 'undo', tone: 'bg-g-50 text-g-700', title: 'Refund to source · finance', text: 'Customer asks for money back. Same phone, account or crypto wallet they paid from, in KES at the day\'s rate.' },
  { icon: 'ban', tone: 'bg-danger-bg text-danger', title: 'Never to the Kokosend balance', text: 'Unless they paid from their Kokosend wallet. Then it goes back there automatically.' },
] as const
</script>

<template>
  <div>
    <ul class="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
      <li
        v-for="rule in RULES"
        :key="rule.title"
        class="flex items-start gap-3.5 rounded-card border border-line bg-surface p-4 md:px-[18px] md:py-5"
      >
        <span
          class="grid size-9 shrink-0 place-items-center rounded-sm"
          :class="rule.tone"
          aria-hidden="true"
        >
          <IconWallet
            v-if="rule.icon === 'wallet'"
            :size="18"
          />
          <IconUndo
            v-else-if="rule.icon === 'undo'"
            :size="18"
          />
          <IconBan
            v-else
            :size="18"
          />
        </span>
        <div class="min-w-0 leading-[normal]">
          <h3 class="text-base font-bold text-ink">
            {{ rule.title }}
          </h3>
          <p class="mt-1 text-sm leading-[1.45] text-soft">
            {{ rule.text }}
          </p>
        </div>
      </li>
    </ul>

    <BaseTabs
      v-model="view"
      class="mt-5"
      :options="views"
      label="Refunds view"
    />

    <div class="mt-4">
      <PaymentsRequests
        v-if="view === 'requests'"
        :rows="openRequests"
        caption="Refund requests"
      />
      <PaymentsCredits v-else-if="view === 'credits'" />
      <PaymentsRequests
        v-else
        :rows="doneRequests"
        caption="Done refund requests"
      />
    </div>

    <div
      v-if="view !== 'credits'"
      class="mt-4 flex flex-wrap items-center justify-between gap-3"
    >
      <p class="text-sm leading-[1.5] text-soft">
        Requests are per order and only up to what's in the customer's market wallet from that order. Over {{ formatKsh(rules.refundApprovalKsh) }} needs approval.
      </p>
      <button
        type="button"
        class="flex items-center gap-1 -my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      >
        Next page
        <IconArrowRight :size="16" />
      </button>
    </div>
  </div>
</template>
