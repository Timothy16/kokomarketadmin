<script setup lang="ts">
import type { MarketRulesBody } from '#shared/types/admin-api'

/**
 * Marketplace rules (GET / PUT /admin/marketplace/rules?market=KE): orders, riders, complaints and refunds,
 * saved together. The API keeps times in seconds; here they show as min, sec or hours.
 */
const { rules, pending, error, refresh, canEdit, save } = useMarketRules()
const { show: toast } = useToast()

/** Number settings: the API field and how many seconds one shown unit is (1 for non-time values). */
const NUMBERS = {
  acceptMin: { api: 'shopAcceptanceSeconds', per: 60 },
  alertMin: { api: 'liveOrdersEscalationSeconds', per: 60 },
  lateKitchenMin: { api: 'kitchenLatenessSeconds', per: 60 },
  riderAcceptSec: { api: 'riderAcceptanceSeconds', per: 1 },
  lateRoadMin: { api: 'roadLatenessSeconds', per: 60 },
  noRiderMin: { api: 'dispatchEscalationSeconds', per: 60 },
  autoConfirmHours: { api: 'deliveryAutoConfirmationSeconds', per: 3600 },
  complaintHours: { api: 'complaintReplySeconds', per: 3600 },
  refundSourceDays: { api: 'refundToSourceWorkingDays', per: 1 },
} as const
type TimeKey = keyof typeof NUMBERS
type NumberKey = TimeKey | 'refundApprovalKsh'
type Draft = Record<NumberKey, number | null> & { removeItems: boolean, riderNeverShop: boolean }
const NUMBER_KEYS = [...Object.keys(NUMBERS), 'refundApprovalKsh'] as NumberKey[]

const saved = computed<Draft | null>(() => {
  const settings = rules.value?.settings
  if (!settings) return null
  const times = Object.fromEntries((Object.keys(NUMBERS) as TimeKey[]).map(key => [key, settings[NUMBERS[key].api] / NUMBERS[key].per]))
  return {
    ...(times as Record<TimeKey, number>),
    refundApprovalKsh: Number(settings.refundApprovalAmount),
    removeItems: settings.allowShopItemRemovalAfterAcceptance,
    riderNeverShop: settings.kokoCoversRiderProblems,
  }
})
/** Only what the admin changed, on top of the saved rules (same on server and browser). */
const edits = ref<Partial<Draft>>({})
const draft = computed(() => ({ ...saved.value, ...edits.value }) as Draft)
function field<K extends keyof Draft>(key: K) {
  return computed({
    get: () => draft.value[key],
    set: (value: Draft[K]) => {
      edits.value = { ...edits.value, [key]: value }
    },
  })
}
const model = reactive({
  acceptMin: field('acceptMin'),
  alertMin: field('alertMin'),
  lateKitchenMin: field('lateKitchenMin'),
  riderAcceptSec: field('riderAcceptSec'),
  lateRoadMin: field('lateRoadMin'),
  noRiderMin: field('noRiderMin'),
  autoConfirmHours: field('autoConfirmHours'),
  complaintHours: field('complaintHours'),
  refundApprovalKsh: field('refundApprovalKsh'),
  refundSourceDays: field('refundSourceDays'),
  removeItems: field('removeItems'),
  riderNeverShop: field('riderNeverShop'),
})

const changed = computed(() => {
  const before = saved.value
  return !!before && (Object.keys(edits.value) as (keyof Draft)[]).some(key => edits.value[key] !== before[key])
})
const errors = reactive<Partial<Record<NumberKey, string>>>({})
const saving = ref(false)

function validate() {
  const d = draft.value
  for (const key of NUMBER_KEYS) {
    const value = d[key]
    errors[key] = value === null || Number.isNaN(value) || value <= 0 || !Number.isInteger(value) ? 'Enter a whole number above 0.' : undefined
  }
  if (!errors.alertMin && !errors.acceptMin && (d.alertMin as number) >= (d.acceptMin as number)) {
    errors.alertMin = 'Must be less than the time a shop has to accept.'
  }
  return NUMBER_KEYS.every(key => !errors[key])
}

function discard() {
  edits.value = {}
  for (const key of NUMBER_KEYS) errors[key] = undefined
}

async function onSave() {
  if (!validate()) return
  const d = draft.value
  const seconds = (key: TimeKey) => Math.round((d[key] ?? 0) * NUMBERS[key].per)
  const body: MarketRulesBody = {
    shopAcceptanceSeconds: seconds('acceptMin'),
    liveOrdersEscalationSeconds: seconds('alertMin'),
    kitchenLatenessSeconds: seconds('lateKitchenMin'),
    riderAcceptanceSeconds: seconds('riderAcceptSec'),
    roadLatenessSeconds: seconds('lateRoadMin'),
    dispatchEscalationSeconds: seconds('noRiderMin'),
    deliveryAutoConfirmationSeconds: seconds('autoConfirmHours'),
    complaintReplySeconds: seconds('complaintHours'),
    refundApprovalAmount: String(d.refundApprovalKsh),
    refundToSourceWorkingDays: seconds('refundSourceDays'),
    allowShopItemRemovalAfterAcceptance: d.removeItems,
    kokoCoversRiderProblems: d.riderNeverShop,
  }
  saving.value = true
  const result = await save(body)
  saving.value = false
  if (!result.ok) return toast(result.message)
  discard()
  toast('Rules saved. The change is in the Activity log.')
}

const isSoon = (value?: string) => value === 'COMING_SOON'
const panel = 'rounded-panel border border-line bg-surface px-5 py-2 sm:px-[22px] xl:self-start'
const heading = 'pb-2 pt-4 text-[17px] font-bold leading-[normal] text-ink'
</script>

<template>
  <div
    v-if="error && !rules"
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
    v-else-if="!rules"
    class="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3"
  >
    <div
      v-for="(column, index) in [6, 6, 5]"
      :key="index"
      class="rounded-panel border border-line bg-surface px-5 py-2 sm:px-[22px] xl:self-start"
    >
      <BaseSkeleton class="mb-3 mt-4 h-5 w-32" />
      <div
        v-for="row in column"
        :key="row"
        class="flex items-center gap-4 border-b border-line py-4 last:border-0"
      >
        <div class="flex-1">
          <BaseSkeleton class="h-4 w-3/4" />
          <BaseSkeleton class="mt-2 h-3 w-1/2" />
        </div>
        <BaseSkeleton class="h-12 w-[120px] rounded-input sm:w-[150px]" />
      </div>
    </div>
    <p
      class="sr-only"
      role="status"
    >
      Loading rules…
    </p>
  </div>

  <div v-else>
    <p
      v-if="!rules.runtimeEnforced"
      class="mb-5 flex items-start gap-2.5 rounded-card border border-warning-line bg-warning-bg px-4 py-3.5 text-[15px] leading-[1.45] text-ink"
    >
      <IconInfo
        :size="16"
        class="mt-0.5 shrink-0 text-warning"
      />
      These rules are saved but not applied to orders yet.
    </p>
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
      <section
        :class="panel"
        aria-labelledby="rules-orders"
      >
        <h2
          id="rules-orders"
          :class="heading"
        >
          Orders
        </h2>
        <MarketRow
          label-id="r-accept"
          title="Shop has to accept within"
          sub="Then cancelled and the customer is refunded."
        >
          <MarketNumberField
            id="accept-min"
            v-model="model.acceptMin"
            :disabled="!canEdit"
            labelledby="r-accept"
            suffix="min"
            :error="errors.acceptMin"
          />
        </MarketRow>
        <MarketRow
          label-id="r-alert"
          title="Alert the Live orders team after"
          sub="Order moves to Needs attention so someone calls."
        >
          <MarketNumberField
            id="alert-min"
            v-model="model.alertMin"
            :disabled="!canEdit"
            labelledby="r-alert"
            suffix="min"
            :error="errors.alertMin"
          />
        </MarketRow>
        <MarketRow
          label-id="r-late-kitchen"
          title="Flag an order late in the kitchen after"
          sub="Past the shop's ready time."
        >
          <MarketNumberField
            id="late-kitchen"
            v-model="model.lateKitchenMin"
            :disabled="!canEdit"
            labelledby="r-late-kitchen"
            suffix="min"
            :error="errors.lateKitchenMin"
          />
        </MarketRow>
        <MarketRow
          label-id="r-code"
          title="Pickup code length"
          sub="Customer shows it at the shop."
        >
          <MarketFixed>{{ rules.fixedSettings.pickupCodeLength }} <span class="ml-auto pl-6 text-sm font-normal text-faint">digits</span></MarketFixed>
        </MarketRow>
        <MarketRow
          label-id="r-remove"
          title="Shop can remove items after accepting"
          sub="Remove only. The money goes to the customer's market wallet."
        >
          <BaseSwitch
            id="remove-items"
            v-model="model.removeItems"
            :disabled="!canEdit"
            aria-labelledby="r-remove"
          />
        </MarketRow>
        <MarketRow
          label-id="r-swap"
          title="Suggest a swap"
          sub="Customer picks a replacement"
        >
          <BaseTag
            v-if="isSoon(rules.comingSoon.suggestItemSwap)"
            tone="warning"
          >
            Coming soon
          </BaseTag>
          <MarketFixed v-else>
            {{ enumLabel(rules.comingSoon.suggestItemSwap) }}
          </MarketFixed>
        </MarketRow>
      </section>

      <section
        :class="panel"
        aria-labelledby="rules-riders"
      >
        <h2
          id="rules-riders"
          :class="heading"
        >
          Riders
        </h2>
        <MarketRow
          label-id="r-rider-accept"
          title="Rider has to accept a ride within"
          sub="Then it goes to the next rider."
        >
          <MarketNumberField
            id="rider-accept"
            v-model="model.riderAcceptSec"
            :disabled="!canEdit"
            labelledby="r-rider-accept"
            suffix="sec"
            :error="errors.riderAcceptSec"
          />
        </MarketRow>
        <MarketRow
          label-id="r-reach"
          title="Rider must reach the shop"
          sub="Compared with the shop's ready time."
        >
          <MarketFixed>{{ enumLabel(rules.fixedSettings.riderArrivalTarget) }}</MarketFixed>
        </MarketRow>
        <MarketRow
          label-id="r-late-road"
          title="Flag a ride late on the road after"
          sub="Shows in Needs attention."
        >
          <MarketNumberField
            id="late-road"
            v-model="model.lateRoadMin"
            :disabled="!canEdit"
            labelledby="r-late-road"
            suffix="min"
            :error="errors.lateRoadMin"
          />
        </MarketRow>
        <MarketRow
          label-id="r-no-rider"
          title="Tell the logistics manager when"
          sub="No rider has taken a ride after this long."
        >
          <MarketNumberField
            id="no-rider"
            v-model="model.noRiderMin"
            :disabled="!canEdit"
            labelledby="r-no-rider"
            suffix="min"
            :error="errors.noRiderMin"
          />
        </MarketRow>
        <MarketRow
          label-id="r-auto-confirm"
          title="Confirm delivery by itself after"
          sub="If the customer doesn't confirm or report."
        >
          <MarketNumberField
            id="auto-confirm"
            v-model="model.autoConfirmHours"
            :disabled="!canEdit"
            labelledby="r-auto-confirm"
            suffix="hours"
            :error="errors.autoConfirmHours"
          />
        </MarketRow>
        <MarketRow
          label-id="r-location"
          title="Live rider location"
          sub="Not at launch"
        >
          <BaseTag
            v-if="isSoon(rules.comingSoon.liveRiderLocation)"
            tone="warning"
          >
            Coming soon
          </BaseTag>
          <MarketFixed v-else>
            {{ enumLabel(rules.comingSoon.liveRiderLocation) }}
          </MarketFixed>
        </MarketRow>
      </section>

      <section
        :class="panel"
        class="lg:col-span-2 xl:col-span-1"
        aria-labelledby="rules-refunds"
      >
        <h2
          id="rules-refunds"
          :class="heading"
        >
          Complaints and refunds
        </h2>
        <MarketRow
          label-id="r-complaint"
          title="Shop replies to a complaint within"
          sub="Then the admin decides."
        >
          <MarketNumberField
            id="complaint-hours"
            v-model="model.complaintHours"
            :disabled="!canEdit"
            labelledby="r-complaint"
            suffix="hours"
            :error="errors.complaintHours"
          />
        </MarketRow>
        <MarketRow
          label-id="r-refund-approval"
          title="Refunds that need approval"
          sub="Above this amount."
        >
          <MarketNumberField
            id="refund-approval"
            v-model="model.refundApprovalKsh"
            :disabled="!canEdit"
            labelledby="r-refund-approval"
            prefix="KSh"
            :error="errors.refundApprovalKsh"
          />
        </MarketRow>
        <MarketRow
          label-id="r-refund-to"
          title="Refunds go to"
          sub="Customer can ask for it back to where they paid."
        >
          <MarketFixed>{{ enumLabel(rules.fixedSettings.refundDestination) }}</MarketFixed>
        </MarketRow>
        <MarketRow
          label-id="r-refund-days"
          title="Refund to source is sent within"
          sub="By finance, working days."
        >
          <MarketNumberField
            id="refund-days"
            v-model="model.refundSourceDays"
            :disabled="!canEdit"
            labelledby="r-refund-days"
            suffix="days"
            :error="errors.refundSourceDays"
          />
        </MarketRow>
        <MarketRow
          label-id="r-rider-shop"
          title="Rider problems never come off the shop"
          sub="Koko covers late or wrong-door deliveries."
        >
          <BaseSwitch
            id="rider-never-shop"
            v-model="model.riderNeverShop"
            :disabled="!canEdit"
            aria-labelledby="r-rider-shop"
          />
        </MarketRow>
      </section>
    </div>

    <div
      v-if="canEdit"
      class="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"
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
        class="w-full px-10 sm:w-auto"
        :loading="saving"
        :disabled="!changed"
        @click="onSave"
      >
        Save changes
      </BaseButton>
    </div>

    <p class="mt-6 flex items-start gap-2.5 text-[15px] leading-[1.45] text-soft">
      <IconLock
        :size="15"
        class="mt-0.5 shrink-0"
      />
      Changing a rule here needs the Super admin or Operations Manager. Every change is saved in the Activity log.
    </p>
  </div>
</template>
