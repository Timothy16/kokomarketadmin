<script setup lang="ts">
import type { PointsSettingsBody } from '#shared/types/admin-api'

/**
 * How customers spend points (GET / PUT /admin/marketplace/points?market=KE). The checkout preview is a
 * sample order that updates as you type. TODO: connect API. This month's numbers aren't in the API yet.
 */
const { points, pending, error, refresh, canEdit, save } = usePointsSettings()
const { show: toast } = useToast()

interface Draft { pointValue: number | null, maxShare: number | null, minOrder: number | null, combine: boolean, coverDelivery: boolean }
type NumberKey = 'pointValue' | 'maxShare' | 'minOrder'
const EMPTY: Draft = { pointValue: null, maxShare: null, minOrder: null, combine: false, coverDelivery: false }

const saved = computed<Draft>(() => {
  const settings = points.value?.settings
  if (!settings) return EMPTY
  return {
    pointValue: Number(settings.pointValue),
    maxShare: settings.maxCoveragePercent,
    minOrder: Number(settings.minimumFoodSubtotal),
    combine: settings.allowMixedPayment,
    coverDelivery: settings.coversDelivery,
  }
})
/** Only what the admin changed, on top of the saved settings (same on server and browser). */
const edits = ref<Partial<Draft>>({})
const draft = computed<Draft>(() => ({ ...saved.value, ...edits.value }))
function field<K extends keyof Draft>(key: K) {
  return computed({
    get: () => draft.value[key],
    set: (value: Draft[K]) => {
      edits.value = { ...edits.value, [key]: value }
    },
  })
}
const pointValue = field('pointValue')
const maxShare = field('maxShare')
const minOrder = field('minOrder')
const combine = field('combine')
const coverDelivery = field('coverDelivery')

const changed = computed(() => (Object.keys(edits.value) as (keyof Draft)[]).some(key => edits.value[key] !== saved.value[key]))
const errors = reactive<Partial<Record<NumberKey, string>>>({})
const saving = ref(false)

// Sample order from the design: shows what the settings mean at checkout.
const ORDER = { food: 2090, packaging: 100, delivery: 150 }
const checkout = computed(() => {
  const d = draft.value
  const value = d.pointValue && d.pointValue > 0 ? d.pointValue : 0
  const share = Math.min(Math.max(d.maxShare ?? 0, 0), 100)
  const base = ORDER.food + ORDER.packaging + (d.coverDelivery ? ORDER.delivery : 0)
  const allowed = ORDER.food >= (d.minOrder ?? 0) && value > 0
  const discount = allowed ? Math.floor((base * share) / 100) : 0
  const used = value ? Math.round(discount / value) : 0
  const shopGets = Math.round(ORDER.food / 1.1) + ORDER.packaging
  return { base, discount, used, total: ORDER.food + ORDER.packaging + ORDER.delivery - discount, share, shopGets, allowed }
})

function validate() {
  const d = draft.value
  errors.pointValue = d.pointValue && d.pointValue > 0 ? undefined : 'Enter a value above 0.'
  errors.maxShare = d.maxShare && d.maxShare > 0 && d.maxShare <= 100 && Number.isInteger(d.maxShare) ? undefined : 'Enter a whole number from 1 to 100.'
  errors.minOrder = d.minOrder !== null && d.minOrder >= 0 ? undefined : 'Enter 0 or more.'
  return !errors.pointValue && !errors.maxShare && !errors.minOrder
}

function discard() {
  edits.value = {}
  errors.pointValue = errors.maxShare = errors.minOrder = undefined
}

async function onSave() {
  if (!validate()) return
  const d = draft.value
  const body: PointsSettingsBody = {
    pointValue: String(d.pointValue),
    minimumFoodSubtotal: String(d.minOrder),
    maxCoveragePercent: d.maxShare ?? 0,
    allowMixedPayment: d.combine,
    coversDelivery: d.coverDelivery,
  }
  saving.value = true
  const result = await save(body)
  saving.value = false
  if (!result.ok) return toast(result.message)
  discard()
  toast('Points settings saved.')
}

const isSoon = (value?: string) => value === 'COMING_SOON'
const pointValueLabel = computed(() => `KSh ${(saved.value.pointValue ?? 0).toFixed(2)}`)
</script>

<template>
  <div
    v-if="error && !points"
    class="flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
    role="alert"
  >
    <p class="text-body text-soft">
      {{ apiErrorMessage(error) }}
    </p>
    <BaseButton
      variant="secondary"
      size="md"
      :loading="pending"
      @click="refresh()"
    >
      Try again
    </BaseButton>
  </div>

  <div
    v-else-if="!points"
    class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,790fr)_minmax(0,686fr)]"
  >
    <div class="flex flex-col gap-5">
      <div
        v-for="panel in [5, 3]"
        :key="panel"
        class="rounded-panel border border-line bg-surface px-5 py-2 sm:px-[22px]"
      >
        <BaseSkeleton class="mb-3 mt-4 h-5 w-40" />
        <div
          v-for="row in panel"
          :key="row"
          class="flex items-center gap-4 border-b border-line py-4 last:border-0"
        >
          <div class="flex-1">
            <BaseSkeleton class="h-4 w-1/2" />
            <BaseSkeleton class="mt-2 h-3 w-3/4" />
          </div>
          <BaseSkeleton class="h-12 w-[120px] rounded-input sm:w-[150px]" />
        </div>
      </div>
    </div>
    <div class="flex flex-col gap-5">
      <div
        v-for="panel in 2"
        :key="panel"
        class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
      >
        <BaseSkeleton class="h-5 w-36" />
        <BaseSkeleton class="mt-4 h-24 w-full rounded-card" />
      </div>
    </div>
    <p
      class="sr-only"
      role="status"
    >
      Loading points settings…
    </p>
  </div>

  <div
    v-else
    class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,790fr)_minmax(0,686fr)]"
  >
    <div class="flex min-w-0 flex-col gap-5">
      <p
        v-if="!points.redemptionEnabled"
        class="flex items-start gap-2.5 rounded-card border border-warning-line bg-warning-bg px-4 py-3.5 text-[15px] leading-[1.45] text-ink"
      >
        <IconInfo
          :size="16"
          class="mt-0.5 shrink-0 text-warning"
        />
        Customers can't spend points yet. These settings apply once points are switched on.
      </p>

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
          :sub="points.funding === 'KOKO' ? 'Paid by Koko, not the shop.' : undefined"
        >
          <MarketNumberField
            id="point-value"
            v-model="pointValue"
            labelledby="pv-label"
            prefix="KSh"
            :step="0.01"
            :decimals="2"
            :disabled="!canEdit"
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
            v-model="maxShare"
            labelledby="ms-label"
            suffix="%"
            :disabled="!canEdit"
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
            v-model="minOrder"
            labelledby="mo-label"
            prefix="KSh"
            :disabled="!canEdit"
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
            v-model="combine"
            :disabled="!canEdit"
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
            v-model="coverDelivery"
            :disabled="!canEdit"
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
          <MarketFixed v-if="points.earning.kokosendTransfers === 'MANAGED_IN_KOKOSEND'">
            Kokosend
          </MarketFixed>
          <BaseTag
            v-else
            tone="warning"
          >
            Coming soon
          </BaseTag>
        </MarketRow>
        <MarketRow
          label-id="earn-label"
          title="Earn points on Koko Market orders"
          :sub="isSoon(points.earning.marketOrders) ? 'Not decided yet' : undefined"
        >
          <BaseTag
            v-if="isSoon(points.earning.marketOrders) || points.earning.pointsPerOrder === null"
            tone="warning"
          >
            Coming soon
          </BaseTag>
          <MarketFixed v-else>
            {{ points.earning.pointsPerOrder }} per order
          </MarketFixed>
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

      <div
        v-if="canEdit"
        class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"
      >
        <BaseButton
          v-if="changed"
          variant="secondary"
          class="w-full px-8 sm:w-auto"
          @click="discard"
        >
          Discard
        </BaseButton>
        <BaseButton
          class="w-full px-8 sm:w-auto"
          :loading="saving"
          :disabled="!changed"
          @click="onSave"
        >
          Save changes
        </BaseButton>
      </div>
      <p
        v-else
        class="text-[15px] text-soft"
      >
        You can see points settings but not change them.
      </p>
    </div>

    <div class="flex min-w-0 flex-col gap-5">
      <!-- TODO: connect API. monthlyUsage is "UNAVAILABLE" for now. -->
      <section
        class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
        aria-labelledby="month-heading"
      >
        <div class="flex items-center justify-between gap-3">
          <h2
            id="month-heading"
            class="text-[17px] font-bold leading-[normal] text-ink"
          >
            This month
          </h2>
          <BaseTag tone="warning">
            Coming soon
          </BaseTag>
        </div>
        <dl class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="rounded-card bg-table-head p-4">
            <dt class="text-sm text-soft">
              Points spent
            </dt>
            <dd class="mt-1.5 text-[26px] font-extrabold leading-none tracking-[-0.03em] text-faint">
              —
            </dd>
          </div>
          <div class="rounded-card bg-g-50 p-4">
            <dt class="text-sm text-soft">
              Cost to Koko
            </dt>
            <dd class="mt-1.5 text-[26px] font-extrabold leading-none tracking-[-0.03em] text-faint">
              —
            </dd>
            <dd class="mt-2 text-sm text-soft">
              At {{ pointValueLabel }} a point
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
