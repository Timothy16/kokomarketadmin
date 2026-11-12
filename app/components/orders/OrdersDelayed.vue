<script setup lang="ts">
import type { LiveOrder } from '~/composables/useLiveOrders'

/**
 * Delayed-order pop-up for a not-accepted order: time left, alerts sent, staff to call.
 * Times are static. TODO: Call and Resend alerts are display-only until calling is designed.
 */
const props = defineProps<{ order: LiveOrder | null }>()
const open = defineModel<boolean>('open', { default: false })

const { detailsFor } = useLiveOrders()
const details = computed(() => (props.order ? detailsFor(props.order) : null))
const delay = computed(() => details.value?.delay)
/** "Kitchenette hasn't accepted yet": the shop's first word. */
const shortName = computed(() => props.order?.shop.split(' ')[0] ?? '')

// Ring: r = 44 → circumference ≈ 276.5
const CIRCUMFERENCE = 2 * Math.PI * 44
const dash = computed(() => `${(delay.value?.leftShare ?? 0) * CIRCUMFERENCE} ${CIRCUMFERENCE}`)
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`${shortName} hasn't accepted yet`"
    wide
  >
    <template #header="{ titleId, close }">
      <header
        v-if="order && delay"
        class="relative flex flex-col gap-4 border-b border-danger-line bg-row-problem px-5 pb-5 pt-6 sm:flex-row sm:items-center sm:gap-5 sm:px-[19px] sm:py-[19px]"
      >
        <div
          class="relative grid size-[100px] shrink-0 place-items-center"
          role="img"
          :aria-label="`${delay.left} left`"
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
            class="relative text-center leading-none text-danger"
            aria-hidden="true"
          >
            <span class="block text-[22px] font-extrabold tracking-[-0.02em]">{{ delay.left }}</span>
            <span class="mt-1 block text-[11px]">left</span>
          </span>
        </div>
        <div class="min-w-0 pr-10">
          <p class="text-xs font-bold uppercase leading-[normal] tracking-[0.08em] text-danger">
            Not accepted · {{ order.id }}
          </p>
          <h2
            :id="titleId"
            class="mt-1.5 text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-h2 sm:leading-[1.2]"
          >
            {{ shortName }} hasn't accepted yet
          </h2>
          <p class="mt-1.5 text-[15px] leading-[1.4] text-danger">
            {{ formatKsh(order.total) }} · placed {{ delay.placed }} · auto-cancels and refunds at {{ delay.autoCancel }}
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

    <template v-if="order && details && delay">
      <h3 class="text-[15px] font-semibold leading-[normal] text-ink">
        What we've sent
      </h3>
      <ul class="mt-3 flex flex-wrap gap-2">
        <li
          v-for="alert in delay.sent"
          :key="alert.label"
          class="flex h-[30px] items-center gap-2 rounded-input bg-chip px-3 text-sm font-semibold leading-[normal] text-ink"
        >
          <span
            class="size-2 rounded-full"
            :class="alert.ok ? 'bg-success' : 'bg-faint'"
            aria-hidden="true"
          />
          {{ alert.label }}<span class="sr-only">{{ alert.ok ? '' : ' (not seen)' }}</span>
        </li>
      </ul>

      <h3 class="mt-6 text-[15px] font-semibold leading-[normal] text-ink">
        Call the store
      </h3>
      <ul class="mt-1">
        <li
          v-for="(person, index) in details.shop.staff"
          :key="person.phone"
          class="flex items-center gap-3 border-b border-line py-3 last:border-0"
        >
          <div class="min-w-0 flex-1">
            <p class="text-base font-bold leading-[normal] text-ink">
              {{ person.name }} · {{ person.role }}
            </p>
            <p class="mt-1 text-sm leading-[normal] text-soft">
              {{ person.phone }}<template v-if="person.note">
                · {{ person.note }}
              </template>
            </p>
          </div>
          <button
            type="button"
            class="flex h-[38px] shrink-0 items-center gap-2 rounded-sm px-3.5 text-[15px] font-bold leading-[normal] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
            :class="index === 0 ? 'bg-primary text-white hover:brightness-95' : 'bg-g-50 text-g-700 hover:bg-g-100'"
            :aria-label="`Call ${person.name}, ${person.phone}`"
          >
            <IconCall :size="15" />
            Call
          </button>
        </li>
      </ul>
    </template>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1"
      >
        <IconWhatsapp :size="18" />
        Resend alerts
      </BaseButton>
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
