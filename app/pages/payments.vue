<script setup lang="ts">
import type { PaymentsTab } from '~/composables/usePayments'

definePageMeta({ adminTitle: 'Payments & reports' })
useSeoMeta({ title: 'Payments & reports' })

const { problems, refundsCount } = usePayments()

// The tab lives in the URL (?tab=refunds) so links and the back button keep it.
const TABS: PaymentsTab[] = ['all', 'problems', 'refunds', 'matching', 'reports']
const route = useRoute()
const router = useRouter()
const tab = computed<PaymentsTab>({
  get: () => (TABS.includes(route.query.tab as PaymentsTab) ? route.query.tab as PaymentsTab : 'all'),
  set: value => router.replace({ query: value === 'all' ? {} : { tab: value } }),
})

const tabs = computed(() => [
  { value: 'all' as const, label: 'All payments' },
  { value: 'problems' as const, label: 'Problems', count: problems.value.length, alert: true },
  { value: 'refunds' as const, label: 'Refunds', count: refundsCount.value },
  { value: 'matching' as const, label: 'Daily matching' },
  { value: 'reports' as const, label: 'Reports' },
])
</script>

<template>
  <div>
    <BaseTabs
      v-model="tab"
      :options="tabs"
      label="Payments section"
    />
    <div class="mt-5">
      <PaymentsAll v-if="tab === 'all'" />
      <template v-else-if="tab === 'problems'">
        <PaymentsTable
          v-if="problems.length"
          :rows="problems"
          caption="Payments with a problem"
        />
        <p
          v-else
          class="rounded-card border border-line bg-surface px-5 py-8 text-center text-[15px] text-soft"
        >
          No payment problems right now.
        </p>
      </template>
      <PaymentsRefunds v-else-if="tab === 'refunds'" />
      <PaymentsMatching v-else-if="tab === 'matching'" />
      <PaymentsReports v-else />
    </div>
  </div>
</template>
