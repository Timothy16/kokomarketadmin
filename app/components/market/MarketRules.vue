<script setup lang="ts">
import type { RulesSettings } from '~/composables/useMarketSettings'

/** Marketplace rules: orders, riders, complaints and refunds. Saved together. */
const { rules, saveRules } = useMarketSettings()
const { show: toast } = useToast()

type NumberKey = { [K in keyof RulesSettings]: RulesSettings[K] extends number ? K : never }[keyof RulesSettings]
const draft = reactive<{ [K in keyof RulesSettings]: RulesSettings[K] extends number ? number | null : boolean }>({ ...rules.value })
const errors = reactive<Partial<Record<NumberKey, string>>>({})
const saving = ref(false)

const NUMBER_KEYS: NumberKey[] = ['acceptMin', 'alertMin', 'lateKitchenMin', 'riderAcceptSec', 'lateRoadMin', 'noRiderMin', 'autoConfirmHours', 'complaintHours', 'refundApprovalKsh', 'refundSourceDays']

function validate() {
  for (const key of NUMBER_KEYS) {
    const value = draft[key] as number | null
    errors[key] = value === null || Number.isNaN(value) || value <= 0 || !Number.isInteger(value) ? 'Enter a whole number above 0.' : undefined
  }
  if (!errors.alertMin && !errors.acceptMin && (draft.alertMin as number) >= (draft.acceptMin as number)) {
    errors.alertMin = 'Must be less than the time a shop has to accept.'
  }
  return NUMBER_KEYS.every(key => !errors[key])
}

async function save() {
  if (!validate()) return
  saving.value = true
  try {
    await saveRules({ ...(draft as RulesSettings) })
    toast('Rules saved. The change is in the Activity log.')
  }
  finally {
    saving.value = false
  }
}

const panel = 'rounded-panel border border-line bg-surface px-5 py-2 sm:px-[22px] xl:self-start'
const heading = 'pb-2 pt-4 text-[17px] font-bold leading-[normal] text-ink'
</script>

<template>
  <div>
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
            v-model="draft.acceptMin"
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
            v-model="draft.alertMin"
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
            v-model="draft.lateKitchenMin"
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
          <MarketFixed>4 <span class="ml-auto pl-6 text-sm font-normal text-faint">digits</span></MarketFixed>
        </MarketRow>
        <MarketRow
          label-id="r-remove"
          title="Shop can remove items after accepting"
          sub="Remove only. The money goes to the customer's market wallet."
        >
          <BaseSwitch
            id="remove-items"
            v-model="draft.removeItems"
            aria-labelledby="r-remove"
          />
        </MarketRow>
        <MarketRow
          label-id="r-swap"
          title="Suggest a swap"
          sub="Customer picks a replacement"
        >
          <BaseTag tone="warning">
            Coming soon
          </BaseTag>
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
            v-model="draft.riderAcceptSec"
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
          <MarketFixed>Before ready time</MarketFixed>
        </MarketRow>
        <MarketRow
          label-id="r-late-road"
          title="Flag a ride late on the road after"
          sub="Shows in Needs attention."
        >
          <MarketNumberField
            id="late-road"
            v-model="draft.lateRoadMin"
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
            v-model="draft.noRiderMin"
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
            v-model="draft.autoConfirmHours"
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
          <BaseTag tone="warning">
            Coming soon
          </BaseTag>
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
            v-model="draft.complaintHours"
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
            v-model="draft.refundApprovalKsh"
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
          <MarketFixed>Market wallet</MarketFixed>
        </MarketRow>
        <MarketRow
          label-id="r-refund-days"
          title="Refund to source is sent within"
          sub="By finance, working days."
        >
          <MarketNumberField
            id="refund-days"
            v-model="draft.refundSourceDays"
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
            v-model="draft.riderNeverShop"
            aria-labelledby="r-rider-shop"
          />
        </MarketRow>
      </section>
    </div>

    <div class="mt-5 flex justify-end">
      <BaseButton
        class="w-full px-10 sm:w-auto"
        :loading="saving"
        @click="save"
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
