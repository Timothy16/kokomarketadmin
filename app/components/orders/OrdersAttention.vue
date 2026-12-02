<script setup lang="ts">
import type { LiveOrderAlert } from '#shared/types/admin-api'

/** "Needs attention · 3": the API's alerts across every tab (code, Shop, reason, how long). */
defineProps<{ alerts: readonly LiveOrderAlert[], count: number, now: number }>()
</script>

<template>
  <section
    class="overflow-hidden rounded-card border border-danger-line bg-surface"
    aria-labelledby="attention-heading"
  >
    <h2
      id="attention-heading"
      class="flex h-[43px] items-center gap-2.5 border-b border-danger-line bg-countdown-alert px-4 text-base font-bold leading-[normal] text-danger md:px-[21px]"
    >
      <IconAlertTriangle class="shrink-0 text-danger-solid" />
      Needs attention · {{ count }}
    </h2>
    <ul>
      <li
        v-for="alert in alerts"
        :key="`${alert.orderId}-${alert.reason}`"
        class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 last:border-0 md:px-[21px] xl:h-[62px] xl:flex-nowrap xl:py-0"
      >
        <p class="w-full min-w-0 leading-[normal] sm:w-auto sm:flex-1 xl:flex xl:items-center xl:gap-4">
          <span class="text-[15px] font-bold text-ink xl:w-[100px] xl:shrink-0">{{ alert.code }}</span>
          <span class="ml-2 text-[15px] font-semibold text-ink xl:ml-0 xl:truncate">{{ alert.shopName }}</span>
        </p>
        <BaseTag :tone="alertReason(alert.reason).tone">
          {{ alertReason(alert.reason).label }}
        </BaseTag>
        <span class="inline-flex min-w-[96px] items-center gap-1.5 text-[15px] font-semibold leading-[normal] text-soft tabular-nums">
          <IconClock
            :size="15"
            class="shrink-0"
          />
          <span><span class="sr-only">For </span>{{ now ? duration(now - Date.parse(alert.since)) : '—' }}</span>
        </span>
        <OrdersOpen
          :id="alert.orderId"
          :code="alert.code"
          class="ml-auto"
        />
      </li>
    </ul>
  </section>
</template>
