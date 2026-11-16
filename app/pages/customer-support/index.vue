<script setup lang="ts">
import type { SupportRequest, SupportTab } from '~/composables/useSupport'

definePageMeta({ adminTitle: 'Customer support' })
useSeoMeta({ title: 'Customer support' })

const { requests, customerById, stats, tabCounts, me } = { ...useSupport(), ...useAdmins() }

// The tab lives in the URL (?tab=resolved) so it survives a refresh.
const TABS: SupportTab[] = ['open', 'mine', 'calls', 'resolved']
const route = useRoute()
const router = useRouter()
const tab = computed<SupportTab>({
  get: () => (TABS.includes(route.query.tab as SupportTab) ? route.query.tab as SupportTab : 'open'),
  set: value => router.replace({ query: value === 'open' ? {} : { tab: value } }),
})
const tabs = computed(() => [
  { value: 'open' as const, label: 'Open requests', count: tabCounts.open, alert: true },
  { value: 'mine' as const, label: 'Assigned to me', count: tabCounts.mine },
  { value: 'calls' as const, label: 'Calls today', count: tabCounts.calls },
  { value: 'resolved' as const, label: 'Resolved', count: tabCounts.resolved },
])

// Search: name, phone, Kokosend tag or order number. "/" jumps to it.
const query = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
function onKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (event.key !== '/' || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) return
  event.preventDefault()
  searchInput.value?.focus()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const matches = (request: SupportRequest) => {
  const words = query.value.trim().toLowerCase()
  if (!words) return true
  const customer = customerById(request.customerId)!
  const digits = words.replace(/\D/g, '')
  return [customer.name, customer.tag, customer.area, request.id, request.orderNote, request.message]
    .some(value => value.toLowerCase().includes(words))
    || (digits.length >= 3 && customer.phone.replace(/\D/g, '').includes(digits))
}

const rows = computed(() => requests.value.filter((request) => {
  if (!matches(request)) return false
  if (tab.value === 'resolved') return request.status === 'resolved'
  if (tab.value === 'mine') return request.status === 'assigned' && request.assignee === me.value.firstName
  return request.status !== 'resolved'
}))

// Log a call, opened from a request that came by phone.
const calling = ref<SupportRequest | null>(null)
const callOpen = ref(false)
function logCall(request: SupportRequest) {
  calling.value = request
  callOpen.value = true
}
</script>

<template>
  <div>
    <form
      role="search"
      class="relative"
      @submit.prevent
    >
      <label
        for="support-search"
        class="sr-only"
      >Search customers and requests</label>
      <IconSearch
        :size="20"
        class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-soft md:left-5"
      />
      <input
        id="support-search"
        ref="searchInput"
        v-model="query"
        type="search"
        autocomplete="off"
        placeholder="Name, phone, Kokosend tag or order number"
        class="h-[54px] w-full rounded-card border-[1.5px] border-g-500 bg-surface pl-12 pr-4 text-base leading-[normal] text-ink shadow-focus outline-none placeholder:text-placeholder md:pl-14 md:pr-40"
      >
      <span
        class="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 text-sm font-semibold text-faint md:block"
        aria-hidden="true"
      >Press / to search</span>
    </form>

    <ul class="mt-5 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <AdminStat
        label="Open requests"
        :value="String(stats.open)"
        :note="`${stats.overThirty} waiting over 30 min`"
      >
        <template #icon>
          <IconMessage :size="16" />
        </template>
      </AdminStat>
      <AdminStat
        label="First reply"
        :value="`${stats.firstReplyMin} min`"
        note="Average today"
      >
        <template #icon>
          <IconClock :size="16" />
        </template>
      </AdminStat>
      <AdminStat
        label="Calls today"
        :value="String(stats.calls)"
        :note="`${stats.callsIn} in · ${stats.callsOut} out`"
      >
        <template #icon>
          <IconCall :size="16" />
        </template>
      </AdminStat>
      <AdminStat
        label="Sent to Problem cases"
        :value="String(stats.toProblemCases)"
        note="Today"
      >
        <template #icon>
          <IconFlag :size="16" />
        </template>
      </AdminStat>
    </ul>

    <BaseTabs
      v-model="tab"
      class="mt-6"
      :options="tabs"
      label="Show requests"
    />

    <div class="mt-5">
      <!-- TODO: connect API. Today's call list isn't designed yet. -->
      <AdminPlaceholder v-if="tab === 'calls'" />
      <SupportRequestsTable
        v-else
        :requests="rows"
        @call="logCall"
      />
    </div>

    <SupportCallModal
      v-if="calling"
      v-model:open="callOpen"
      :customer="customerById(calling.customerId)!"
      :about="calling.callAbout ?? ['No order']"
      :request-id="calling.id"
    />
  </div>
</template>
