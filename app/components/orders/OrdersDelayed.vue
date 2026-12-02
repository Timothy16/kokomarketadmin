<script setup lang="ts">
import type { LiveOrderDetail, LiveOrderRow } from '#shared/types/admin-api'

/**
 * Delayed-order pop-up: opens by itself on a Not accepted order. Live countdown to the accept time,
 * the shop's phone (Call on phones, WhatsApp everywhere). "What we've sent" is Coming soon.
 */
const props = defineProps<{ detail: LiveOrderDetail, row: LiveOrderRow | null, now: number }>()
const open = defineModel<boolean>('open', { default: false })

const shop = computed(() => props.detail.people.shop)
const placedAt = computed(() => props.row?.stageEnteredAt ?? props.detail.timeline.find(event => event.type === 'placed')?.at ?? null)
const acceptWindow = computed(() => {
  const start = Date.parse(placedAt.value ?? '')
  const end = Date.parse(props.row?.acceptBy ?? '')
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? { start, end } : null
})
const leftMs = computed(() => (acceptWindow.value && props.now ? Math.max(0, acceptWindow.value.end - props.now) : null))
const left = computed(() => (leftMs.value === null ? '—' : countdown(leftMs.value)))
const share = computed(() => (acceptWindow.value && leftMs.value !== null ? leftMs.value / (acceptWindow.value.end - acceptWindow.value.start) : 0))

// Ring: r = 44
const CIRCUMFERENCE = 2 * Math.PI * 44
const dash = computed(() => `${share.value * CIRCUMFERENCE} ${CIRCUMFERENCE}`)

const summary = computed(() => {
  const parts = [formatMinor(props.detail.total.amountMinor, props.detail.total.currency)]
  if (placedAt.value) parts.push(`placed ${clockTime(placedAt.value, props.now)}`)
  if (props.row?.acceptBy) {
    parts.push(`${leftMs.value === 0 ? 'auto-cancels and refunds now' : `auto-cancels and refunds at ${clockTime(props.row.acceptBy, props.now)}`}`)
  }
  return parts.join(' · ')
})

const tel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
const whatsapp = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`${shop.name} hasn't accepted yet`"
    wide
  >
    <template #header="{ titleId, close }">
      <header class="relative flex flex-col gap-4 border-b border-danger-line bg-row-problem px-5 pb-5 pt-6 sm:flex-row sm:items-center sm:gap-5 sm:px-[19px] sm:py-[19px]">
        <div
          class="relative grid size-[100px] shrink-0 place-items-center"
          role="img"
          :aria-label="leftMs === null ? 'Time left unknown' : `${left} left to accept`"
        >
          <svg
            viewBox="0 0 100 100"
            class="absolute inset-0 size-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke-width="8"
              class="stroke-danger-bg"
            />
            <circle
              v-if="share > 0"
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke-width="8"
              stroke-linecap="round"
              :stroke-dasharray="dash"
              class="stroke-danger-solid"
            />
          </svg>
          <span
            class="relative text-center leading-none text-danger tabular-nums"
            aria-hidden="true"
          >
            <span class="block text-[22px] font-extrabold tracking-[-0.02em]">{{ left }}</span>
            <span class="mt-1 block text-[11px]">left</span>
          </span>
        </div>
        <div class="min-w-0 pr-10">
          <p class="text-xs font-bold uppercase leading-[normal] tracking-[0.08em] text-danger">
            Not accepted · {{ detail.code }}
          </p>
          <h2
            :id="titleId"
            class="mt-1.5 break-words text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-h2 sm:leading-[1.2]"
          >
            {{ shop.name }} hasn't accepted yet
          </h2>
          <p class="mt-1.5 text-[15px] leading-[1.4] text-danger">
            {{ summary }}
          </p>
        </div>
        <button
          type="button"
          class="absolute right-4 top-4 grid size-[34px] place-items-center rounded-full border-[1.5px] border-ink text-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          aria-label="Close"
          @click="close"
        >
          <IconX :size="16" />
        </button>
      </header>
    </template>

    <div class="flex flex-wrap items-center gap-2">
      <h3 class="text-[15px] font-semibold leading-[normal] text-ink">
        What we've sent
      </h3>
      <BaseTag tone="warning">
        Coming soon
      </BaseTag>
    </div>

    <h3 class="mt-6 text-[15px] font-semibold leading-[normal] text-ink">
      Call the store
    </h3>
    <div
      v-if="shop.phone"
      class="mt-1 flex items-center gap-3 py-3"
    >
      <div class="min-w-0 flex-1">
        <p class="break-words text-base font-bold leading-[normal] text-ink">
          {{ shop.name }}
        </p>
        <p class="mt-1 text-sm leading-[normal] text-soft">
          {{ shop.phone }}
        </p>
      </div>
      <a
        :href="tel(shop.phone)"
        class="flex h-[38px] shrink-0 items-center gap-2 rounded-sm bg-primary px-3.5 text-[15px] font-bold leading-[normal] text-white hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30 sm:hidden"
        :aria-label="`Call ${shop.name}, ${shop.phone}`"
      >
        <IconCall :size="15" />
        Call
      </a>
      <a
        :href="whatsapp(shop.phone)"
        target="_blank"
        rel="noopener noreferrer"
        class="flex h-[38px] shrink-0 items-center gap-2 rounded-sm bg-g-50 px-3.5 text-[15px] font-bold leading-[normal] text-g-700 hover:bg-g-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
        :aria-label="`Message ${shop.name} on WhatsApp (opens in a new tab)`"
      >
        <IconWhatsapp :size="15" />
        <span class="hidden min-[420px]:inline">Message</span>
      </a>
    </div>
    <p
      v-else
      class="mt-2 text-[15px] leading-[1.4] text-soft"
    >
      This Shop has no phone number on file.
    </p>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1"
        @click="open = false"
      >
        Let it auto-cancel
      </BaseButton>
    </template>
  </BaseModal>
</template>
