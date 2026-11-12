<script setup lang="ts">
import type { ShopsTab } from '~/composables/useShops'

definePageMeta({ adminTitle: 'Shops' })
useSeoMeta({ title: 'Shops' })

const route = useRoute()
const router = useRouter()
const { shops, openApplications, counts } = useShops()

// The tab lives in the URL (?tab=applications) so the Review breadcrumb can come back to it.
const TABS: ShopsTab[] = ['all', 'applications', 'live', 'suspended']
const tab = computed<ShopsTab>({
  get: () => (TABS.includes(route.query.tab as ShopsTab) ? route.query.tab as ShopsTab : 'all'),
  set: value => router.replace({ query: value === 'all' ? {} : { tab: value } }),
})

const tabs = computed(() => [
  { value: 'all' as const, label: 'All shops', count: counts.value.all },
  { value: 'applications' as const, label: 'Applications', count: counts.value.applications, alert: true },
  { value: 'live' as const, label: 'Live', count: counts.value.live },
  { value: 'suspended' as const, label: 'Suspended', count: counts.value.suspended },
])

const rows = computed(() => shops.value.filter((shop) => {
  if (tab.value === 'live') return shop.status === 'live'
  if (tab.value === 'suspended') return shop.status === 'suspended'
  return true
}))
</script>

<template>
  <div>
    <BaseTabs
      v-model="tab"
      :options="tabs"
      label="Show shops"
    />

    <template v-if="tab === 'applications'">
      <div class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ShopsApplicationCard
          v-for="application in openApplications"
          :key="application.id"
          :application="application"
        />
      </div>
      <p
        v-if="!openApplications.length"
        class="mt-5 rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
      >
        No applications waiting.
      </p>
      <p class="mt-4 flex items-start gap-2.5 text-[15px] leading-[1.45] text-soft">
        <IconInfo
          :size="16"
          class="mt-0.5 shrink-0"
        />
        Approving a store sends the Shop their set-up checklist. The store goes live only after the Shop finishes it.
      </p>
    </template>

    <template v-else>
      <!-- TODO: connect API. Filters and export are display-only for now. -->
      <div class="mt-5 flex flex-wrap items-center gap-3">
        <div class="-mx-4 flex min-w-0 flex-1 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
          <AdminFilterButton label="All types" />
          <AdminFilterButton label="All areas">
            <template #icon>
              <IconMapPin />
            </template>
          </AdminFilterButton>
          <AdminFilterButton label="All statuses" />
        </div>
        <button
          type="button"
          class="flex h-10 shrink-0 items-center gap-2 rounded-input border border-line bg-surface px-4 text-[15px] font-semibold leading-[normal] text-soft transition-colors hover:bg-g-25 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        >
          <IconDownload />
          Export CSV
        </button>
      </div>
      <ShopsTable
        class="mt-4"
        :shops="rows"
      />
    </template>
  </div>
</template>
