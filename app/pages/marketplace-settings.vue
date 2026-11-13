<script setup lang="ts">
definePageMeta({ adminTitle: 'Marketplace settings' })
useSeoMeta({ title: 'Marketplace settings' })

type Tab = 'categories' | 'commission' | 'delivery' | 'points' | 'rules'
const TABS: { value: Tab, label: string }[] = [
  { value: 'categories', label: 'Categories' },
  { value: 'commission', label: 'Commission' },
  { value: 'delivery', label: 'Delivery pricing' },
  { value: 'points', label: 'Points' },
  { value: 'rules', label: 'Rules' },
]

// The tab lives in the URL (?tab=points) so it can be linked to and survives a refresh.
const route = useRoute()
const router = useRouter()
const tab = computed<Tab>({
  get: () => TABS.some(item => item.value === route.query.tab) ? route.query.tab as Tab : 'categories',
  set: value => router.replace({ query: value === 'categories' ? {} : { tab: value } }),
})
</script>

<template>
  <div>
    <BaseTabs
      v-model="tab"
      :options="TABS"
      label="Settings section"
    />
    <div class="mt-5">
      <MarketCategories v-if="tab === 'categories'" />
      <MarketCommission v-else-if="tab === 'commission'" />
      <MarketDelivery v-else-if="tab === 'delivery'" />
      <MarketPoints v-else-if="tab === 'points'" />
      <MarketRules v-else />
    </div>
  </div>
</template>
