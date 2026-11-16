<script setup lang="ts">
import type { CasesTab } from '~/composables/useProblemCases'

definePageMeta({ adminTitle: 'Problem cases' })
useSeoMeta({ title: 'Problem cases' })

const { cases, approvals, closed, counts } = useProblemCases()
const { rules } = useMarketSettings()

// The tab lives in the URL (?tab=closed) so the case page's breadcrumb can come back to it.
const TABS: CasesTab[] = ['decision', 'shop', 'approval', 'closed']
const route = useRoute()
const router = useRouter()
const tab = computed<CasesTab>({
  get: () => (TABS.includes(route.query.tab as CasesTab) ? route.query.tab as CasesTab : 'decision'),
  set: value => router.replace({ query: value === 'decision' ? {} : { tab: value } }),
})
const tabs = computed(() => [
  { value: 'decision' as const, label: 'Needs a decision', count: counts.value.decision, alert: true },
  { value: 'shop' as const, label: 'Waiting for Shop', count: counts.value.shop },
  { value: 'approval' as const, label: 'Waiting for approval', count: counts.value.approval, alert: true },
  { value: 'closed' as const, label: 'Closed', count: counts.value.closed },
])

// Needs a decision lists every open case, then the ones waiting for a Shop.
const open = computed(() => [
  ...cases.value.filter(item => item.status === 'decision'),
  ...cases.value.filter(item => item.status === 'shop'),
])
const waiting = computed(() => cases.value.filter(item => item.status === 'shop'))

const note = 'mt-4 flex items-start gap-2.5 text-sm leading-[1.5] text-soft md:text-[15px]'
</script>

<template>
  <div>
    <BaseTabs
      v-model="tab"
      :options="tabs"
      label="Show cases"
    />

    <!-- TODO: connect API. Filters and Export CSV are display only for now. -->
    <div class="mt-5 flex flex-wrap items-center gap-3">
      <div class="-mx-4 flex min-w-0 flex-1 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        <AdminFilterButton label="All reasons" />
        <AdminFilterButton label="All Shops">
          <template #icon>
            <IconStore :size="16" />
          </template>
        </AdminFilterButton>
        <AdminFilterButton label="This week">
          <template #icon>
            <IconCalendar :size="16" />
          </template>
        </AdminFilterButton>
      </div>
      <AdminExport />
    </div>

    <div class="mt-4">
      <template v-if="tab === 'decision'">
        <CasesOpenTable :cases="open" />
        <p :class="note">
          <IconInfo
            :size="16"
            class="mt-0.5 shrink-0"
          />
          Shop money for each order stays on hold until its case is closed. Shops get 24 hours to reply.
        </p>
      </template>

      <template v-else-if="tab === 'shop'">
        <CasesShopTable :cases="waiting" />
        <p :class="note">
          <IconInfo
            :size="16"
            class="mt-0.5 shrink-0"
          />
          <span>The shop gets the case on its Complaints page, plus WhatsApp and SMS. <strong class="font-bold text-g-700">Remind</strong> sends it again. If there is no reply in 24 hours, you decide using the customer's report.</span>
        </p>
      </template>

      <template v-else-if="tab === 'approval'">
        <CasesApprovalTable :entries="approvals" />
        <p :class="note">
          <IconInfo
            :size="16"
            class="mt-0.5 shrink-0"
          />
          <span>Refunds over {{ formatKsh(rules.refundApprovalKsh) }} need a second person. <strong class="font-bold text-g-700">Approve</strong> pays the refund and closes the case. <strong class="font-bold text-g-700">Send back</strong> returns it to Needs a decision with your note.</span>
        </p>
      </template>

      <CasesClosedTable
        v-else
        :cases="closed"
        :total="counts.closed"
      />
    </div>
  </div>
</template>
