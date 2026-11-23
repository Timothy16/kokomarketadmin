<script setup lang="ts">
import type { ShopsTab } from '~/composables/useShops'

definePageMeta({ adminTitle: 'Shops' })
useSeoMeta({ title: 'Shops' })

const route = useRoute()
const router = useRouter()

// The tab lives in the URL (?tab=applications) so the Review breadcrumb can come back to it.
// Each tab loads its own list; the API sends no counts, so the tabs show none.
const TABS: ShopsTab[] = ['all', 'applications', 'live', 'suspended']
const tab = computed<ShopsTab>({
  get: () => (TABS.includes(route.query.tab as ShopsTab) ? route.query.tab as ShopsTab : 'all'),
  set: value => router.replace({ query: value === 'all' ? {} : { tab: value } }),
})

const tabs = [
  { value: 'all' as const, label: 'All shops' },
  { value: 'applications' as const, label: 'Applications' },
  { value: 'live' as const, label: 'Live' },
  { value: 'suspended' as const, label: 'Suspended' },
]
</script>

<template>
  <div>
    <BaseTabs
      v-model="tab"
      :options="tabs"
      label="Show shops"
    />

    <ShopsApplications v-if="tab === 'applications'" />
    <ShopsList
      v-else-if="tab === 'live'"
      key="live"
      fixed-status="live"
    />
    <!-- TODO: connect API. The API has no suspended status yet. -->
    <div
      v-else-if="tab === 'suspended'"
      class="mt-5 flex flex-col items-center gap-3 rounded-card border border-line bg-surface px-5 py-10 text-center"
    >
      <BaseTag tone="warning">
        Coming soon
      </BaseTag>
      <p class="text-body text-soft">
        Suspended shops will show here.
      </p>
    </div>
    <ShopsList
      v-else
      key="all"
    />
  </div>
</template>
