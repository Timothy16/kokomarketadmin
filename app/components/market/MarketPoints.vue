<script setup lang="ts">
import type { PointsSettings } from '~/composables/useMarketSettings'

/** How customers spend points; the checkout preview updates as you type. */
const { points, savePoints } = useMarketSettings()
const { show: toast } = useToast()

type NumberKey = 'pointValue' | 'maxShare' | 'minOrder'
const draft = reactive<{ [K in keyof PointsSettings]: K extends NumberKey ? number | null : boolean }>({ ...points.value })
const errors = reactive<Partial<Record<NumberKey, string>>>({})
const saving = ref(false)

// TODO: connect API. Sample month numbers and the sample checkout from the design.
const MONTH = { spent: 412_600, orders: 318 }
const ORDER = { food: 2090, packaging: 100, delivery: 150 }

const checkout = computed(() => {
  const value = draft.pointValue && draft.pointValue > 0 ? draft.pointValue : 0
  const share = Math.min(Math.max(draft.maxShare ?? 0, 0), 100)
  const base = ORDER.food + ORDER.packaging + (draft.coverDelivery ? ORDER.delivery : 0)
  const allowed = ORDER.food >= (draft.minOrder ?? 0) && value > 0
  const discount = allowed ? Math.floor((base * share) / 100) : 0
  const used = value ? Math.round(discount / value) : 0
  const shopGets = Math.round(ORDER.food / 1.1) + ORDER.packaging
  return { base, discount, used, total: ORDER.food + ORDER.packaging + ORDER.delivery - discount, share, shopGets, allowed }
})

function validate() {
  errors.pointValue = draft.pointValue && draft.pointValue > 0 ? undefined : 'Enter a value above 0.'
  errors.maxShare = draft.maxShare && draft.maxShare > 0 && draft.maxShare <= 100 ? undefined : 'Enter 1 to 100.'
  errors.minOrder = draft.minOrder !== null && draft.minOrder >= 0 ? undefined : 'Enter 0 or more.'
  return !errors.pointValue && !errors.maxShare && !errors.minOrder
}

async function save() {
  if (!validate()) return
  saving.value = true
  try {
    await savePoints({ ...(draft as PointsSettings) })
    toast('Points settings saved.')
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,790fr)_minmax(0,686fr)]">
    <div class="flex min-w-0 flex-col gap-5">
      <section
        class="rounded-panel border border-line bg-surface px-5 py-2 sm:px-[22px]"
        aria-labelledby="spending-heading"
      >
        <h2
          id="spending-heading"
          class="pb-2 pt-4 text-[17px] font-bold leading-[normal] text-ink"
        >
          Spending points
        </h2>
        <MarketRow
          label-id="pv-label"
          title="1 point is worth"
          sub="Paid by Koko, not the shop."
        >
          <MarketNumberField
            id="point-value"
            v-model="draft.pointValue"
            labelledby="pv-label"
            prefix="KSh"
            :step="0.01"
            :decimals="2"
            :error="errors.pointValue"
          />
        </MarketRow>
        <MarketRow
          label-id="ms-label"
          title="Most points per order"
          sub="Share of the order total a customer can pay with points."
        >
          <MarketNumberField
            id="max-share"
            v-model="draft.maxShare"
            labelledby="ms-label"
            suffix="%"
            :error="errors.maxShare"
          />
        </MarketRow>
        <MarketRow
          label-id="mo-label"
          title="Smallest order that can use points"
          sub="Before packaging and delivery."
        >
          <MarketNumberField
            id="min-order"
            v-model="draft.minOrder"
            labelledby="mo-label"
            prefix="KSh"
            :error="errors.minOrder"
          />
        </MarketRow>
        <MarketRow
          label-id="combine-label"
          title="Use points with other ways to pay"
          sub="Points first, then wallet, M-Pesa or card for the rest."
        >
          <BaseSwitch
            id="combine"
            v-model="draft.combine"
            aria-labelledby="combine-label"
          />
        </MarketRow>
        <MarketRow
          label-id="cover-label"
          title="Points can cover the delivery fee"
          sub="Off means points only reduce food and packaging."
        >
          <BaseSwitch
            id="cover-delivery"
            v-model="draft.coverDelivery"
            aria-labelledby="cover-label"
          />
        </MarketRow>
      </section>

      <section
        class="rounded-panel border border-line bg-surface px-5 py-2 sm:px-[22px]"
        aria-labelledby="earning-heading"
      >
        <h2
          id="earning-heading"
          class="pb-2 pt-4 text-[17px] font-bold leading-[normal] text-ink"
        >
          Earning points
        </h2>
        <MarketRow
          label-id="ks-label"
          title="From Kokosend transfers"
          sub="Set in the main Kokosend admin."
        >
          <MarketFixed>Kokosend</MarketFixed>
        </MarketRow>
        <MarketRow
          label-id="earn-label"
          title="Earn points on Koko Market orders"
          sub="Not decided yet"
        >
          <BaseTag tone="warning">
            Coming soon
          </BaseTag>
        </MarketRow>
        <MarketRow
          label-id="expire-label"
          title="Points that run out"
          sub="Not decided yet"
        >
          <BaseTag tone="warning">
            Coming soon
          </BaseTag>
        </MarketRow>
      </section>

      <div class="flex justify-end">
        <BaseButton
          class="w-full px-8 sm:w-auto"
          :loading="saving"
          @click="save"
        >
          Save changes
        </BaseButton>
      </div>
    </div>

    <div class="flex min-w-0 flex-col gap-5">
      <section
        class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
        aria-labelledby="month-heading"
      >
        <div class="flex items-baseline justify-between gap-3">
          <h2
            id="month-heading"
            class="text-[17px] font-bold leading-[normal] text-ink"
          >
            This month
          </h2>
          <span class="text-[15px] text-soft">Since 1 Nov</span>
        </div>
        <dl class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="rounded-card bg-table-head p-4">
            <dt class="text-sm text-soft">
              Points spent
            </dt>
            <dd class="mt-1.5 text-[26px] font-extrabold leading-none tracking-[-0.03em] text-ink">
              {{ MONTH.spent.toLocaleString('en-KE') }}
            </dd>
            <dd class="mt-2 text-sm text-soft">
              On {{ MONTH.orders }} orders
            </dd>
          </div>
          <div class="rounded-card bg-g-50 p-4">
            <dt class="text-sm text-soft">
              Cost to Koko
            </dt>
            <dd class="mt-1.5 text-[26px] font-extrabold leading-none tracking-[-0.03em] text-g-700">
              {{ formatKsh(MONTH.spent * points.pointValue) }}
            </dd>
            <dd class="mt-2 text-sm text-soft">
              At KSh {{ points.pointValue.toFixed(2) }} a point
            </dd>
          </div>
        </dl>
      </section>

      <section
        class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
        aria-labelledby="checkout-heading"
      >
        <h2
          id="checkout-heading"
          class="text-[17px] font-bold leading-[normal] text-ink"
        >
          How it looks at checkout
        </h2>
        <dl
          class="mt-3 text-[15px] leading-[normal]"
          aria-live="polite"
        >
          <div class="flex items-center justify-between gap-3 border-b border-line py-3">
            <dt class="text-soft">
              Food (delivery prices)
            </dt>
            <dd class="font-bold text-ink">
              {{ formatKsh(ORDER.food) }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-3 border-b border-line py-3">
            <dt class="text-soft">
              Packaging
            </dt>
            <dd class="font-bold text-ink">
              {{ formatKsh(ORDER.packaging) }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-3 border-b border-line py-3">
            <dt class="text-soft">
              Delivery · Koko rider
            </dt>
            <dd class="font-bold text-ink">
              {{ formatKsh(ORDER.delivery) }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-3 border-b border-line py-3 font-bold text-g-700">
            <dt>Points used · {{ checkout.used.toLocaleString('en-KE') }}</dt>
            <dd>– {{ formatKsh(checkout.discount) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-3 pt-3.5 text-[19px] font-bold text-ink">
            <dt>Customer pays</dt>
            <dd>{{ formatKsh(checkout.total) }}</dd>
          </div>
        </dl>
        <p class="mt-4 flex items-start gap-2.5 text-sm leading-[1.5] text-soft">
          <IconInfo
            :size="16"
            class="mt-0.5 shrink-0"
          />
          <span v-if="checkout.allowed">
            {{ checkout.share }}% of food{{ draft.coverDelivery ? ', packaging and delivery' : ' and packaging' }} ({{ formatKsh(checkout.base) }}) is {{ formatKsh(checkout.discount) }}. The shop still gets its full {{ formatKsh(checkout.shopGets) }}; Koko covers the points.
          </span>
          <span v-else>
            This order is under the {{ formatKsh(draft.minOrder ?? 0) }} minimum, so points can't be used.
          </span>
        </p>
      </section>
    </div>
  </div>
</template>
