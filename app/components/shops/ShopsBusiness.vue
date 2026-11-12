<script setup lang="ts">
import type { ShopApplication } from '~/composables/useShops'

defineProps<{ application: ShopApplication }>()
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
        v-for="row in [
          { label: 'Business name', value: application.name },
          { label: 'Type', value: application.type },
          { label: 'Address', value: application.business.address },
          { label: 'Owner', value: application.owner },
        ]"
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
      <div class="flex items-start justify-between gap-4 border-b border-line py-3">
        <dt class="shrink-0 text-soft">
          Phone
        </dt>
        <dd class="flex items-center justify-end gap-1.5 text-right font-semibold text-success">
          <IconCheck :size="13" />{{ application.business.phone }} · verified
        </dd>
      </div>
      <div class="flex items-start justify-between gap-4 border-b border-line py-3">
        <dt class="shrink-0 text-soft">
          Email
        </dt>
        <dd class="break-all text-right font-semibold text-ink">
          {{ application.business.email }}
        </dd>
      </div>
      <div class="flex items-start justify-between gap-4 border-b border-line py-3">
        <dt class="shrink-0 text-soft">
          Payout
        </dt>
        <dd class="text-right font-semibold text-ink">
          {{ application.business.payoutLine }}
        </dd>
      </div>
      <div
        v-if="application.business.mpesaName"
        class="flex items-start justify-between gap-4 border-b border-line py-3"
      >
        <dt class="shrink-0 text-soft">
          M-Pesa name
        </dt>
        <dd class="flex items-center justify-end gap-1.5 text-right font-semibold text-success">
          <IconCheck :size="13" />{{ application.business.mpesaName }} · matches owner
        </dd>
      </div>
      <div class="flex items-start justify-between gap-4 pt-3">
        <dt class="shrink-0 text-soft">
          Applied
        </dt>
        <dd class="text-right font-semibold text-ink">
          {{ application.applied }}
        </dd>
      </div>
    </dl>
  </section>
</template>
