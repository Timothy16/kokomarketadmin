<script setup lang="ts">
import type { ShopApplicationDetail } from '#shared/types/admin-api'

/**
 * The application's shop and business. Type, address, owner, phone, email and payout
 * aren't in the API yet ("Coming soon").
 */
const props = defineProps<{ application: ShopApplicationDetail }>()

const rows = computed(() => {
  const { shop, submittedAt, decidedAt, decisionReason, status } = props.application
  return [
    { label: 'Shop name', value: shop.name },
    { label: 'Business', value: shop.vendor.name },
    { label: 'Location', value: shop.location },
    { label: 'Applied', value: formatDayTime(submittedAt) },
    ...(decidedAt ? [{ label: status === 'rejected' ? 'Rejected' : 'Decided', value: formatDayTime(decidedAt) }] : []),
    ...(decisionReason ? [{ label: 'Reason', value: decisionReason }] : []),
  ]
})

const SOON = ['Type', 'Address', 'Owner', 'Phone', 'Email', 'Payout']
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:px-[22px] sm:py-6"
    aria-labelledby="business-heading"
  >
    <h2
      id="business-heading"
      class="border-b border-line pb-4 text-[17px] font-bold leading-[normal] text-ink"
    >
      Business
    </h2>
    <dl class="text-[15px] leading-[1.3]">
      <div
        v-for="row in rows"
        :key="row.label"
        class="flex items-start justify-between gap-4 border-b border-line py-3"
      >
        <dt class="shrink-0 text-soft">
          {{ row.label }}
        </dt>
        <dd class="text-right font-semibold text-ink">
          {{ row.value }}
        </dd>
      </div>
      <div
        v-for="label in SOON"
        :key="label"
        class="flex items-center justify-between gap-4 border-b border-line py-3 last:border-0 last:pb-0"
      >
        <dt class="shrink-0 text-soft">
          {{ label }}
        </dt>
        <dd>
          <BaseTag tone="warning">
            Coming soon
          </BaseTag>
        </dd>
      </div>
    </dl>
  </section>
</template>
