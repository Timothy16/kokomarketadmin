<script setup lang="ts">
import type { RefundRequest } from '~/composables/usePayments'

/** Refund requests (or done ones): back to the original source. Process / View opens the request drawer. */
defineProps<{ rows: readonly RefundRequest[], caption: string }>()

const openId = ref<string | null>(null)
const drawerOpen = computed({
  get: () => openId.value !== null,
  set: (value) => {
    if (!value) openId.value = null
  },
})
</script>

<template>
  <div>
    <p
      v-if="!rows.length"
      class="rounded-card border border-line bg-surface px-5 py-8 text-center text-[15px] text-soft"
    >
      Nothing here yet.
    </p>

    <!-- Desktop table -->
    <div
      v-else
      class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block"
    >
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          {{ caption }}
        </caption>
        <colgroup>
          <col class="w-[8.5%]">
          <col class="w-[12.5%]">
          <col class="w-[9%]">
          <col class="w-[9.5%]">
          <col class="w-[24.5%]">
          <col class="w-[12.5%]">
          <col class="w-[9.5%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[62px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[21px] font-bold"
            >
              Request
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
              From
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Amount
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Back to (original source)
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
              They get
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="request in rows"
            :key="request.id"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <th
              scope="row"
              class="h-[63px] pl-[21px] pr-3 font-bold text-ink"
            >
              {{ request.id }}
            </th>
            <td class="py-2.5 pr-3">
              <span class="block truncate font-bold text-ink">{{ request.customer }}</span>
              <span class="mt-0.5 block text-table text-soft">Asked {{ request.asked }}</span>
            </td>
            <td class="pr-3 text-ink">
              {{ request.order }}
            </td>
            <td class="whitespace-nowrap pr-3 font-bold text-ink">
              {{ formatKsh(request.amount) }}
            </td>
            <td class="py-2.5 pr-3">
              <span class="flex items-center gap-3">
                <PaymentsMethod
                  :method="request.method"
                  size="lg"
                />
                <span class="min-w-0">
                  <span class="block font-bold text-ink">{{ request.backTo }}</span>
                  <span class="mt-0.5 block text-table text-soft">{{ request.backToNote }}</span>
                </span>
              </span>
            </td>
            <td class="pl-3 pr-2">
              <BaseTag :tone="REQUEST_STATUS[request.status].tone">
                {{ REQUEST_STATUS[request.status].label }}
              </BaseTag>
            </td>
            <td class="whitespace-nowrap pr-3 text-ink">
              {{ request.theyGet }}
            </td>
            <td class="pr-[21px] text-right">
              <BaseButton
                v-if="request.status === 'to-pay'"
                size="sm"
                :aria-label="`Process ${request.id}`"
                @click="openId = request.id"
              >
                Process
              </BaseButton>
              <BaseButton
                v-else
                variant="secondary"
                size="sm"
                :aria-label="`View ${request.id}`"
                @click="openId = request.id"
              >
                View
              </BaseButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per request -->
    <ul
      v-if="rows.length"
      class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
    >
      <li
        v-for="request in rows"
        :key="request.id"
        class="flex flex-col rounded-card border border-line bg-surface p-4 leading-[normal]"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-[15px] font-bold text-ink">
              {{ request.id }} · {{ request.customer }}
            </h3>
            <p class="mt-1 text-table text-soft">
              Asked {{ request.asked }} · {{ request.order }}
            </p>
          </div>
          <BaseTag :tone="REQUEST_STATUS[request.status].tone">
            {{ REQUEST_STATUS[request.status].label }}
          </BaseTag>
        </div>
        <div class="mt-3 flex items-center gap-3">
          <PaymentsMethod
            :method="request.method"
            size="lg"
          />
          <span class="min-w-0 text-sm">
            <span class="block font-bold text-ink">{{ request.backTo }}</span>
            <span class="mt-0.5 block text-soft">{{ request.backToNote }}</span>
          </span>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt class="text-soft">
            Amount
          </dt>
          <dd class="text-right font-bold text-ink">
            {{ formatKsh(request.amount) }}
          </dd>
          <dt class="text-soft">
            They get
          </dt>
          <dd class="text-right text-ink">
            {{ request.theyGet }}
          </dd>
        </dl>
        <div class="mt-auto pt-3">
          <div class="border-t border-line pt-3">
            <BaseButton
              v-if="request.status === 'to-pay'"
              size="sm"
              :aria-label="`Process ${request.id}`"
              @click="openId = request.id"
            >
              Process
            </BaseButton>
            <BaseButton
              v-else
              variant="secondary"
              size="sm"
              :aria-label="`View ${request.id}`"
              @click="openId = request.id"
            >
              View
            </BaseButton>
          </div>
        </div>
      </li>
    </ul>

    <PaymentsRequestDrawer
      v-model:open="drawerOpen"
      :request-id="openId"
    />
  </div>
</template>
