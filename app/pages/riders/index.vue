<script setup lang="ts">
import type { RidersTab } from '~/composables/useRiders'

definePageMeta({ adminTitle: 'Riders & logistics' })
useSeoMeta({ title: 'Riders & logistics' })

// The tab lives in the URL (?tab=riders) so breadcrumbs and the back button keep it.
const TABS: RidersTab[] = ['live', 'riders', 'history']
const route = useRoute()
const router = useRouter()
const tab = computed<RidersTab>({
  get: () => (TABS.includes(route.query.tab as RidersTab) ? route.query.tab as RidersTab : 'live'),
  set: value => router.replace({ query: value === 'live' ? {} : { tab: value } }),
})

const tabs = [
  { value: 'live' as const, label: 'Live' },
  { value: 'riders' as const, label: 'Riders' },
  { value: 'history' as const, label: 'Ride history' },
]
</script>

<template>
  <div>
    <BaseTabs
      v-model="tab"
      :options="tabs"
      label="Riders section"
    />
    <div class="mt-5">
      <RidersLive v-if="tab === 'live'" />
      <RidersList v-else-if="tab === 'riders'" />
      <RidersHistory v-else />
    </div>
  </div>
</template>
