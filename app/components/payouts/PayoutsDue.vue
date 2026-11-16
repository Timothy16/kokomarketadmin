<script setup lang="ts">
/**
 * Due today: tonight's 6 PM payout run. Ticked shops make up the run; the dark card adds them up
 * live. "Send for approval" sends the run to Approvals.
 */
const { due, shopById, selected, run, runSent, sendRun, allStats } = usePayouts()
const { show: toast } = useToast()
const sending = ref(false)

const allTicked = computed({
  get: () => selected.value.length === due.length,
  set: (value: boolean) => (selected.value = value ? due.map(row => row.shopId) : []),
})
const someTicked = computed(() => selected.value.length > 0 && selected.value.length < due.length)

function toggle(shopId: string, value: boolean) {
  selected.value = value ? [...selected.value, shopId] : selected.value.filter(id => id !== shopId)
}

async function send() {
  sending.value = true
  try {
    await sendRun()
    toast(`Payout run of ${formatKsh(run.value.total)} sent for approval.`)
  }
  finally {
    sending.value = false
  }
}

// TODO: connect API. NGN and USD have nothing due; the chips are display only.
const CURRENCIES = [
  { code: 'KES', note: computed(() => `${due.length} shops due`) },
  { code: 'NGN', note: computed(() => 'None due') },
  { code: 'USD', note: computed(() => 'None due') },
]
</script>

<template>
  <div>
    <!-- Payout run -->
    <section
      class="flex flex-col gap-5 rounded-panel bg-g-900 p-5 sm:px-6 lg:py-6 xl:flex-row xl:items-center xl:gap-8"
      aria-labelledby="run-heading"
    >
      <div class="min-w-0 flex-1">
        <h2
          id="run-heading"
          class="text-[13px] font-bold uppercase leading-[normal] tracking-[0.06em] text-g-300 md:text-sm"
        >
          Payout run · Today 6:00 PM · KES
        </h2>
        <p
          class="mt-2 text-[30px] font-extrabold leading-none tracking-[-0.035em] text-white md:text-[34px]"
          aria-live="polite"
        >
          {{ formatKsh(run.total) }}
        </p>
        <p class="mt-3 text-sm leading-[1.4] text-muted-dark">
          {{ run.shops }} shops on Daily · delivered and collected orders · {{ formatKsh(run.held) }} held for complaints
        </p>
      </div>
      <dl class="grid grid-cols-3 gap-4 border-t border-g-800 pt-4 xl:flex xl:gap-8 xl:border-0 xl:pt-0">
        <div>
          <dt class="text-[13px] leading-[normal] text-muted-dark">
            M-Pesa
          </dt>
          <dd class="mt-1 whitespace-nowrap text-base font-extrabold leading-[normal] tracking-[-0.02em] text-white md:text-[19px]">
            {{ run.mpesa.count }} · {{ formatKshShort(run.mpesa.total) }}
          </dd>
        </div>
        <div>
          <dt class="text-[13px] leading-[normal] text-muted-dark">
            Bank
          </dt>
          <dd class="mt-1 whitespace-nowrap text-base font-extrabold leading-[normal] tracking-[-0.02em] text-white md:text-[19px]">
            {{ run.bank.count }} · {{ formatKshShort(run.bank.total) }}
          </dd>
        </div>
        <div>
          <dt class="text-[13px] leading-[normal] text-muted-dark">
            Retry from yesterday
          </dt>
          <dd class="mt-1 text-base font-extrabold leading-[normal] text-danger-solid md:text-[19px]">
            {{ run.retries }}
          </dd>
        </div>
      </dl>
      <button
        type="button"
        class="flex h-12 shrink-0 items-center justify-center gap-2 rounded-input bg-g-300 px-7 text-base font-bold leading-[normal] text-g-900 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-300/40 disabled:opacity-60"
        :disabled="sending || runSent || !run.shops"
        @click="send"
      >
        <span
          v-if="sending"
          class="size-4 animate-spin rounded-full border-2 border-g-900/30 border-t-g-900"
          aria-hidden="true"
        />
        {{ runSent ? 'Sent for approval' : 'Send for approval' }}
      </button>
    </section>

    <!-- Currencies -->
    <div class="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center">
      <div
        class="-mx-4 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0"
        role="group"
        aria-label="Currency"
      >
        <button
          v-for="currency in CURRENCIES"
          :key="currency.code"
          type="button"
          class="flex h-[42px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-input border-[1.5px] bg-surface px-4 leading-[normal] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :class="currency.code === 'KES' ? 'border-g-500 bg-g-25' : 'border-line'"
          :aria-pressed="currency.code === 'KES'"
        >
          <span class="text-[15px] font-bold text-ink">{{ currency.code }}</span>
          <span class="text-sm text-soft">{{ currency.note.value }}</span>
        </button>
      </div>
      <p class="text-sm leading-[1.4] text-soft xl:ml-auto xl:text-right xl:text-[15px]">
        Instant today: {{ allStats.instantToday }} payouts · {{ formatKsh(allStats.paidToday) }} · paid automatically, see All payouts
      </p>
    </div>

    <!-- Desktop table -->
    <div class="mt-4 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Shops in today's payout run
        </caption>
        <colgroup>
          <col class="w-[4.6%]">
          <col class="w-[20%]">
          <col class="w-[9%]">
          <col class="w-[7.7%]">
          <col class="w-[11.6%]">
          <col class="w-[10.8%]">
          <col class="w-[14%]">
          <col class="w-[14%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[46px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px]"
            >
              <AdminCheck
                v-model="allTicked"
                :indeterminate="someTicked"
                label="All shops in the run"
              />
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Shop
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Timing
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Orders
            </th>
            <th
              scope="col"
              class="text-right font-bold"
            >
              Pay now
            </th>
            <th
              scope="col"
              class="pr-3 text-right font-bold"
            >
              Held
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              To
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Status
            </th>
            <th scope="col">
              <span class="sr-only">Ledger</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in due"
            :key="row.shopId"
            class="border-b border-line last:border-0"
          >
            <td class="h-16 pl-[19px]">
              <AdminCheck
                :model-value="selected.includes(row.shopId)"
                :label="`Include ${shopById(row.shopId).name}`"
                @update:model-value="toggle(row.shopId, $event)"
              />
            </td>
            <td class="py-2.5 pr-3">
              <PayoutsShop
                :shop="shopById(row.shopId)"
                :sub="shopById(row.shopId).landmark"
              />
            </td>
            <td class="pr-3">
              <BaseTag>{{ shopById(row.shopId).timing }}</BaseTag>
            </td>
            <td class="pr-3 text-[15px] text-ink">
              {{ row.orders ?? '—' }}
            </td>
            <td class="whitespace-nowrap text-right text-[15px] font-bold text-ink">
              {{ formatKsh(row.payNow) }}
            </td>
            <td
              class="whitespace-nowrap pr-3 text-right text-[15px] font-bold"
              :class="row.held ? 'text-warning' : 'text-warning-solid'"
            >
              {{ row.held ? formatKsh(row.held) : '—' }}
            </td>
            <td class="pr-3">
              <PayoutsTo :to="shopById(row.shopId).to" />
            </td>
            <td class="pr-3">
              <BaseTag :tone="row.status.tone">
                {{ row.status.label }}
              </BaseTag>
            </td>
            <td class="pr-[19px] text-right">
              <NuxtLink
                :to="`/payouts/${row.shopId}`"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Ledger for ${shopById(row.shopId).name}`"
              >
                Ledger
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: one card per shop -->
    <div class="mt-4 xl:hidden">
      <label class="mb-3 flex w-fit cursor-pointer items-center gap-2.5 text-sm font-semibold text-ink">
        <AdminCheck
          v-model="allTicked"
          :indeterminate="someTicked"
          label="All shops in the run"
        />
        All shops
      </label>
      <ul class="grid grid-cols-1 gap-3 md:grid-cols-2">
        <li
          v-for="row in due"
          :key="row.shopId"
          class="rounded-card border border-line bg-surface p-4"
        >
          <div class="flex items-center gap-3">
            <AdminCheck
              :model-value="selected.includes(row.shopId)"
              :label="`Include ${shopById(row.shopId).name}`"
              @update:model-value="toggle(row.shopId, $event)"
            />
            <PayoutsShop
              class="flex-1"
              :shop="shopById(row.shopId)"
              :sub="shopById(row.shopId).landmark"
            />
          </div>
          <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm leading-[normal]">
            <dt class="text-soft">
              Pay now
            </dt>
            <dd class="text-right font-bold text-ink">
              {{ formatKsh(row.payNow) }}
            </dd>
            <dt class="text-soft">
              Held
            </dt>
            <dd
              class="text-right font-bold"
              :class="row.held ? 'text-warning' : 'text-warning-solid'"
            >
              {{ row.held ? formatKsh(row.held) : '—' }}
            </dd>
            <dt class="text-soft">
              Timing · orders
            </dt>
            <dd class="flex items-center justify-end gap-2 text-ink">
              <BaseTag>{{ shopById(row.shopId).timing }}</BaseTag>{{ row.orders ?? '—' }}
            </dd>
            <dt class="text-soft">
              To
            </dt>
            <dd class="flex justify-end">
              <PayoutsTo :to="shopById(row.shopId).to" />
            </dd>
          </dl>
          <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
            <BaseTag :tone="row.status.tone">
              {{ row.status.label }}
            </BaseTag>
            <NuxtLink
              :to="`/payouts/${row.shopId}`"
              class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
              :aria-label="`Ledger for ${shopById(row.shopId).name}`"
            >
              Ledger
            </NuxtLink>
          </div>
        </li>
      </ul>
    </div>

    <p class="mt-4 flex items-start gap-2.5 text-sm leading-[1.5] text-soft md:text-[15px]">
      <IconInfo
        :size="16"
        class="mt-0.5 shrink-0"
      />
      Pay now = the shop's own prices plus packaging. Koko's 5% or 10% and the delivery fee are never in a payout. Held = money in an open complaint. Weekly shops join the run on Mondays, monthly shops on the 1st.
    </p>
  </div>
</template>
