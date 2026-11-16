<script setup lang="ts">
import type { Payment } from '~/composables/usePayments'

/**
 * Payments table (All payments and Problems). Problem rows are tinted.
 * View opens the paid-twice check on KM-20490; other rows are display only until the API exists.
 */
defineProps<{ rows: readonly Payment[], caption: string }>()

const drawerOpen = ref(false)
const hasDetail = (payment: Payment) => payment.order === DUPLICATE.order

const tag = (payment: Payment) => {
  const status = PAYMENT_STATUS[payment.status]
  return { tone: status.tone, label: payment.statusNote ? `${status.label} ${payment.statusNote}` : status.label }
}
const tint = (payment: Payment) => {
  if (payment.status === 'short') return 'bg-row-problem'
  if (payment.status !== 'confirmed') return 'bg-row-highlight'
  return ''
}

function view(payment: Payment) {
  if (hasDetail(payment)) drawerOpen.value = true
}
</script>

<template>
  <div>
    <!-- Desktop table -->
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          {{ caption }}
        </caption>
        <colgroup>
          <col class="w-[10%]">
          <col class="w-[12.7%]">
          <col class="w-[14.7%]">
          <col class="w-[16%]">
          <col class="w-[8.5%]">
          <col class="w-[12.7%]">
          <col class="w-[16%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Order
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Time
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Customer
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Method
            </th>
            <th
              scope="col"
              class="text-right font-bold"
            >
              Amount
            </th>
            <th
              scope="col"
              class="pl-3 font-bold"
            >
              Status
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Reference
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="payment in rows"
            :key="payment.order"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
            :class="tint(payment)"
          >
            <th
              scope="row"
              class="h-[59px] pl-[19px] pr-3 font-bold text-ink"
            >
              {{ payment.order }}
            </th>
            <td class="pr-3 text-soft">
              {{ payment.time }}
            </td>
            <td class="truncate pr-3 text-ink">
              {{ payment.customer }}
            </td>
            <td class="pr-3">
              <span class="flex items-center gap-2.5 text-ink">
                <PaymentsMethod
                  :method="payment.method"
                  size="lg"
                />
                <span class="truncate">{{ payment.methodLabel }}</span>
              </span>
            </td>
            <td class="whitespace-nowrap text-right font-bold text-ink">
              {{ formatKsh(payment.amount) }}
            </td>
            <td class="pl-3">
              <BaseTag :tone="tag(payment).tone">
                {{ tag(payment).label }}
              </BaseTag>
              <span
                v-if="payment.settled"
                class="mt-1 block text-[12.5px] text-soft"
              >{{ payment.settled }}</span>
            </td>
            <td class="py-2.5 pr-3 text-table text-ink">
              <span class="block truncate">{{ payment.reference }}</span>
              <span
                v-if="payment.referenceNote"
                class="mt-0.5 block truncate text-soft"
              >{{ payment.referenceNote }}</span>
            </td>
            <td class="pr-[19px] text-right">
              <button
                type="button"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`View ${payment.order}`"
                @click="view(payment)"
              >
                View
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per payment -->
    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="payment in rows"
        :key="payment.order"
        class="rounded-card border border-line p-4 leading-[normal]"
        :class="tint(payment) || 'bg-surface'"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-[15px] font-bold text-ink">
              {{ payment.order }} · {{ payment.customer }}
            </h3>
            <p class="mt-1 text-table text-soft">
              {{ payment.time }}
            </p>
          </div>
          <BaseTag :tone="tag(payment).tone">
            {{ tag(payment).label }}
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt class="text-soft">
            Method
          </dt>
          <dd class="flex items-center justify-end gap-2 text-ink">
            <PaymentsMethod
              :method="payment.method"
              size="sm"
            />
            {{ payment.methodLabel }}
          </dd>
          <dt class="text-soft">
            Amount
          </dt>
          <dd class="text-right font-bold text-ink">
            {{ formatKsh(payment.amount) }}
          </dd>
          <dt class="text-soft">
            Reference
          </dt>
          <dd class="min-w-0 text-right text-ink">
            <span class="block truncate">{{ payment.reference }}</span>
            <span
              v-if="payment.referenceNote"
              class="mt-0.5 block truncate text-soft"
            >{{ payment.referenceNote }}</span>
          </dd>
        </dl>
        <p
          v-if="payment.settled"
          class="mt-2 text-[13px] text-soft"
        >
          {{ payment.settled }}
        </p>
        <div class="mt-3 border-t border-line pt-3">
          <BaseButton
            variant="light"
            size="sm"
            :aria-label="`View ${payment.order}`"
            @click="view(payment)"
          >
            View
          </BaseButton>
        </div>
      </li>
    </ul>

    <PaymentsDuplicateDrawer v-model:open="drawerOpen" />
  </div>
</template>
