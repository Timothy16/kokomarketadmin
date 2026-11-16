<script setup lang="ts">
import type { Unmatched } from '~/composables/usePayments'

/**
 * Daily matching: what each payment partner says against our orders, payouts to Shops,
 * and money that arrived with no order linked. Pick a day, Download and Find order are display only.
 */
const { unmatched, refundUnmatched } = usePayments()
const { show: toast } = useToast()
const refunding = ref<string | null>(null)

async function refund(item: Unmatched) {
  refunding.value = item.reference
  try {
    await refundUnmatched(item.reference)
    toast(`${item.amount} sent back to where it came from (${item.reference}).`)
  }
  finally {
    refunding.value = null
  }
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="flex flex-wrap items-baseline gap-x-2 leading-[normal]">
        <span class="text-xl font-extrabold tracking-[-0.03em] text-ink">{{ MATCHING.day }}</span>
        <span class="text-[15px] text-soft">{{ MATCHING.checkedAt }}</span>
      </h2>
      <!-- TODO: connect API. Pick a day and Download are display only. -->
      <div class="flex gap-3">
        <BaseButton
          variant="secondary"
          size="md"
        >
          <IconCalendar :size="17" />
          Pick a day
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="md"
        >
          <IconDownload :size="17" />
          Download
        </BaseButton>
      </div>
    </div>

    <ul class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-4">
      <li
        v-for="method in MATCHING.methods"
        :key="method.method"
        class="min-w-0 rounded-card border border-line bg-surface p-[18px] leading-[normal]"
      >
        <div class="flex items-center gap-3">
          <PaymentsMethod
            :method="method.method"
            size="lg"
          />
          <h3 class="min-w-0 flex-1 text-[17px] font-bold text-ink">
            {{ method.label }}
          </h3>
          <span
            class="shrink-0 text-sm font-bold"
            :class="method.notMatched ? 'text-danger' : 'text-success'"
          >{{ method.notMatched ? `${method.notMatched} to check` : 'All matched' }}</span>
        </div>
        <div
          class="mt-4 flex h-2 overflow-hidden rounded-full bg-g-500"
          role="img"
          :aria-label="`${method.matched} matched, ${method.notMatched} not matched`"
        >
          <span
            v-if="method.notMatched"
            class="ml-auto h-full w-[2%] min-w-1.5 bg-danger-solid"
          />
        </div>
        <dl class="mt-3 flex flex-col gap-2 text-[15px]">
          <div class="flex justify-between gap-3">
            <dt class="text-soft">
              Partner says
            </dt>
            <dd class="font-bold text-ink">
              {{ method.partnerSays }}
            </dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt class="text-soft">
              Matched
            </dt>
            <dd class="font-bold text-ink">
              {{ method.matched }}
            </dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt class="text-soft">
              Not matched
            </dt>
            <dd
              class="font-bold"
              :class="method.notMatched ? 'text-danger' : 'text-ink'"
            >
              {{ method.notMatched }}
            </dd>
          </div>
        </dl>
      </li>
      <li class="min-w-0 rounded-card bg-g-900 p-[18px] leading-[normal]">
        <h3 class="text-[17px] font-bold text-white">
          Payouts to Shops
        </h3>
        <dl class="mt-4 flex flex-col gap-2.5 text-[15px]">
          <div class="flex justify-between gap-3">
            <dt class="text-muted-dark">
              Sent
            </dt>
            <dd class="whitespace-nowrap font-bold text-white">
              {{ MATCHING.payouts.sent }}
            </dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt class="text-muted-dark">
              Confirmed by partners
            </dt>
            <dd class="whitespace-nowrap font-bold text-white">
              {{ MATCHING.payouts.confirmed }}
            </dd>
          </div>
          <div class="flex justify-between gap-3">
            <dt class="text-muted-dark">
              Failed
            </dt>
            <dd class="whitespace-nowrap font-bold text-danger-line">
              {{ MATCHING.payouts.failed }}
            </dd>
          </div>
        </dl>
      </li>
    </ul>

    <section
      class="mt-4 overflow-hidden rounded-card border border-line bg-surface"
      aria-labelledby="not-matched"
    >
      <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-4 md:px-[19px]">
        <h3
          id="not-matched"
          class="text-lg font-bold leading-[normal] text-ink"
        >
          Not matched · {{ unmatched.length }}
        </h3>
        <p class="text-[15px] font-medium text-soft">
          Money arrived with no order linked
        </p>
      </div>

      <p
        v-if="!unmatched.length"
        class="border-t border-line px-5 py-6 text-center text-[15px] text-soft"
      >
        Everything is matched.
      </p>

      <!-- Desktop table -->
      <table
        v-if="unmatched.length"
        class="hidden w-full table-fixed text-left xl:table"
      >
        <caption class="sr-only">
          Money with no order linked
        </caption>
        <colgroup>
          <col class="w-[12.7%]">
          <col class="w-[11.9%]">
          <col class="w-[33%]">
          <col class="w-[10.9%]">
          <col class="w-[13.7%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-y border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Reference
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Method
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              What we see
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
              Koko order
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in unmatched"
            :key="item.reference"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <th
              scope="row"
              class="h-[62px] pl-[19px] pr-3 text-table font-normal text-ink"
            >
              {{ item.reference }}
            </th>
            <td class="pr-3">
              <span class="flex items-center gap-2.5 text-ink">
                <PaymentsMethod
                  :method="item.method"
                  size="md"
                />
                {{ item.methodLabel }}
              </span>
            </td>
            <td class="pr-3 text-ink">
              {{ item.whatWeSee }}
            </td>
            <td class="whitespace-nowrap pr-3 font-bold text-ink">
              {{ item.amount }}
            </td>
            <td class="pr-3 text-soft">
              No order found
            </td>
            <td class="pr-[19px]">
              <div class="flex justify-end gap-2">
                <BaseButton
                  variant="light"
                  size="sm"
                  :aria-label="`Find order for ${item.reference}`"
                >
                  Find order
                </BaseButton>
                <BaseButton
                  size="sm"
                  :loading="refunding === item.reference"
                  :aria-label="`Refund ${item.reference}`"
                  @click="refund(item)"
                >
                  Refund
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Phones and tablets -->
      <ul
        v-if="unmatched.length"
        class="grid grid-cols-1 border-t border-line md:grid-cols-2 xl:hidden"
      >
        <li
          v-for="item in unmatched"
          :key="item.reference"
          class="border-b border-line p-4 leading-[normal] last:border-0 md:border-b-0 md:odd:border-r"
        >
          <div class="flex items-center justify-between gap-3">
            <span class="flex items-center gap-2.5 text-[15px] font-bold text-ink">
              <PaymentsMethod
                :method="item.method"
                size="md"
              />
              {{ item.methodLabel }}
            </span>
            <span class="font-bold text-ink">{{ item.amount }}</span>
          </div>
          <p class="mt-3 text-[15px] leading-[1.4] text-ink">
            {{ item.whatWeSee }}
          </p>
          <p class="mt-1 text-table text-soft">
            {{ item.reference }} · No order found
          </p>
          <div class="mt-3 flex gap-2">
            <BaseButton
              variant="light"
              size="sm"
              class="flex-1"
              :aria-label="`Find order for ${item.reference}`"
            >
              Find order
            </BaseButton>
            <BaseButton
              size="sm"
              class="flex-1"
              :loading="refunding === item.reference"
              :aria-label="`Refund ${item.reference}`"
              @click="refund(item)"
            >
              Refund
            </BaseButton>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
