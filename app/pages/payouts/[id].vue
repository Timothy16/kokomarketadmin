<script setup lang="ts">
import { LEDGER_SHOP } from '~/composables/usePayouts'

// A shop's ledger. Only Kitchenette Kilimani's is designed; other shops show "Coming soon".
definePageMeta({
  adminTitle: () => {
    const id = String(useRoute().params.id)
    return usePayouts().balances.some(row => row.shopId === id) ? usePayouts().shopById(id).name : 'Shop'
  },
  adminBreadcrumb: { label: 'Shop balances', to: '/payouts?tab=balances' },
  adminAction: { label: 'Statement' },
})

const route = useRoute()
const { ledger, ledgerStats, shopById } = usePayouts()
const isDesigned = computed(() => route.params.id === LEDGER_SHOP)
useSeoMeta({ title: () => (isDesigned.value ? shopById(LEDGER_SHOP).name : 'Shop ledger') })
</script>

<template>
  <div v-if="isDesigned">
    <ul class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <PayoutsStat
        label="Owed now"
        :value="formatKsh(ledgerStats.owed)"
        note="In today's 6 PM run"
        dark
      >
        <template #icon>
          <IconWallet :size="16" />
        </template>
      </PayoutsStat>
      <PayoutsStat
        label="On hold"
        :value="formatKsh(ledgerStats.held)"
        :note="ledgerStats.heldNote"
        tone="warning"
      >
        <template #icon>
          <IconLock :size="16" />
        </template>
      </PayoutsStat>
      <PayoutsStat
        label="Paid this month"
        :value="formatKsh(ledgerStats.paidMonth)"
        :note="`${ledgerStats.payouts} payouts`"
      />
      <PayoutsStat
        label="Koko earned from them"
        :value="formatKsh(ledgerStats.kokoEarned)"
        note="5% on their prices"
      />
    </ul>

    <!-- TODO: connect API. Filters are display only for now. -->
    <div class="-mx-4 mt-5 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
      <AdminFilterButton label="This week">
        <template #icon>
          <IconCalendar :size="16" />
        </template>
      </AdminFilterButton>
      <AdminFilterButton label="All types" />
    </div>

    <PayoutsLedger
      class="mt-4"
      :entries="ledger"
    />
  </div>

  <AdminPlaceholder v-else />
</template>
