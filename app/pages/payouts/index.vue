<script setup lang="ts">
import type { PayoutsTab } from '~/composables/usePayouts'

definePageMeta({ adminTitle: 'Payouts & earnings' })
useSeoMeta({ title: 'Payouts & earnings' })

const { failed } = usePayouts()

// The tab lives in the URL (?tab=balances) so a ledger's breadcrumb can come back to it.
const TABS: PayoutsTab[] = ['due', 'all', 'failed', 'balances']
const route = useRoute()
const router = useRouter()
const tab = computed<PayoutsTab>({
  get: () => (TABS.includes(route.query.tab as PayoutsTab) ? route.query.tab as PayoutsTab : 'due'),
  set: value => router.replace({ query: value === 'due' ? {} : { tab: value } }),
})

const tabs = computed(() => [
  { value: 'due' as const, label: 'Due today' },
  { value: 'all' as const, label: 'All payouts' },
  { value: 'failed' as const, label: 'Failed', count: failed.length, alert: true },
  { value: 'balances' as const, label: 'Shop balances' },
])
</script>

<template>
  <div>
    <BaseTabs
      v-model="tab"
      :options="tabs"
      label="Payouts section"
    />
    <div class="mt-5">
      <PayoutsDue v-if="tab === 'due'" />
      <PayoutsAll v-else-if="tab === 'all'" />
      <PayoutsFailed v-else-if="tab === 'failed'" />
      <PayoutsBalances v-else />
    </div>
  </div>
</template>
