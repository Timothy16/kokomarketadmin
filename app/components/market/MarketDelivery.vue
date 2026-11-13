<script setup lang="ts">
import type { DeliveryPricing } from '~/composables/useMarketSettings'

/**
 * Delivery pricing: flat fee or per km. Edits are a draft; "Send for approval" sends the chosen
 * option to Approvals (Martin Koko). What's live doesn't change until it's approved.
 */
const { delivery, deliveryWaiting, sendDeliveryForApproval } = useMarketSettings()
const { show: toast } = useToast()

type Draft = { [K in keyof DeliveryPricing]: K extends 'mode' ? DeliveryPricing['mode'] : number | null }
const draft = reactive<Draft>({ ...delivery.value })
const errors = reactive<Partial<Record<keyof DeliveryPricing, string>>>({})
const sending = ref(false)

const DISTANCES = ['5', '8', '10', '12', '15'] as const
const flatMax = computed({
  get: () => String(draft.flatMaxKm ?? 12) as typeof DISTANCES[number],
  set: (value: string) => (draft.flatMaxKm = Number(value)),
})
const perKmMax = computed({
  get: () => String(draft.perKmMaxKm ?? 12) as typeof DISTANCES[number],
  set: (value: string) => (draft.perKmMaxKm = Number(value)),
})

const ROWS = [1, 3, 5, 8, 12]
const preview = computed(() => ROWS.map(km => ({
  km,
  flat: draft.flatFee ?? 0,
  perKm: Math.max(draft.minFee ?? 0, (draft.startFee ?? 0) + (draft.perKm ?? 0) * km),
  minimum: (draft.startFee ?? 0) + (draft.perKm ?? 0) * km <= (draft.minFee ?? 0),
})))

function validate() {
  const fields: (keyof DeliveryPricing)[] = draft.mode === 'flat' ? ['flatFee'] : ['startFee', 'perKm', 'minFee']
  let ok = true
  for (const key of ['flatFee', 'startFee', 'perKm', 'minFee'] as const) errors[key] = undefined
  for (const key of fields) {
    const value = draft[key] as number | null
    if (value === null || Number.isNaN(value) || value <= 0) {
      errors[key] = 'Enter an amount above 0.'
      ok = false
    }
  }
  return ok
}

function discard() {
  Object.assign(draft, delivery.value)
  for (const key of Object.keys(errors) as (keyof DeliveryPricing)[]) errors[key] = undefined
}

async function send() {
  if (!validate()) return
  sending.value = true
  try {
    await sendDeliveryForApproval({ ...(draft as DeliveryPricing) })
    toast('Delivery pricing sent to Martin Koko for approval.')
  }
  finally {
    sending.value = false
  }
}

const tagFor = (mode: DeliveryPricing['mode']) => {
  if (delivery.value.mode === mode) return { label: 'Live now', tone: 'success' as const }
  if (deliveryWaiting.value === mode) return { label: 'Not live · waiting approval', tone: 'neutral' as const }
  return null
}

const moneyField = 'flex h-[52px] items-center gap-3 rounded-input border bg-surface px-4 transition-[border-color,box-shadow] focus-within:border-g-500 focus-within:shadow-focus'
const moneyInput = 'min-w-0 flex-1 bg-transparent text-base font-semibold leading-[normal] text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none'
function setNumber(key: keyof DeliveryPricing, event: Event) {
  const raw = (event.target as HTMLInputElement).value.trim();
  (draft as Record<string, unknown>)[key] = raw === '' ? null : Number(raw)
}
</script>

<template>
  <div>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <!-- Flat fee -->
      <section
        class="rounded-panel border-[1.5px] bg-surface p-5 transition-colors sm:p-6"
        :class="draft.mode === 'flat' ? 'border-g-500 shadow-focus' : 'border-line'"
      >
        <label class="flex cursor-pointer items-start gap-3">
          <input
            v-model="draft.mode"
            type="radio"
            name="delivery-mode"
            value="flat"
            class="mt-1 size-[22px] shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-field bg-surface transition-[border-width,border-color] checked:border-[7px] checked:border-g-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25"
          >
          <span class="min-w-0 flex-1">
            <span class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[19px] font-bold leading-[normal] text-ink">Flat fee</span>
              <BaseTag
                v-if="tagFor('flat')"
                :tone="tagFor('flat')!.tone"
              >{{ tagFor('flat')!.label }}</BaseTag>
            </span>
            <span class="mt-1 block text-[15px] text-soft">Same fee for every delivery</span>
          </span>
        </label>
        <div class="mt-5 flex flex-col gap-4">
          <div>
            <label
              for="flat-fee"
              class="mb-[7px] block text-label leading-[normal] text-ink"
            >Delivery fee</label>
            <div
              :class="[moneyField, errors.flatFee ? 'border-danger-solid' : 'border-field']"
            >
              <span class="text-faint">KSh</span>
              <input
                id="flat-fee"
                :value="draft.flatFee ?? ''"
                type="number"
                inputmode="numeric"
                min="0"
                :class="moneyInput"
                :aria-invalid="errors.flatFee ? 'true' : undefined"
                :aria-describedby="errors.flatFee ? 'flat-fee-error' : undefined"
                @input="setNumber('flatFee', $event)"
              >
            </div>
            <p
              v-if="errors.flatFee"
              id="flat-fee-error"
              class="mt-1.5 text-caption text-danger"
            >
              {{ errors.flatFee }}
            </p>
          </div>
          <BaseSelect
            id="flat-max"
            v-model="flatMax"
            label="Longest delivery we accept"
            :options="DISTANCES"
          >
            <template #option="{ option }">
              {{ option }} km by road
            </template>
          </BaseSelect>
        </div>
      </section>

      <!-- Per km -->
      <section
        class="rounded-panel border-[1.5px] bg-surface p-5 transition-colors sm:p-6"
        :class="draft.mode === 'per-km' ? 'border-g-500 shadow-focus' : 'border-line'"
      >
        <label class="flex cursor-pointer items-start gap-3">
          <input
            v-model="draft.mode"
            type="radio"
            name="delivery-mode"
            value="per-km"
            class="mt-1 size-[22px] shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-field bg-surface transition-[border-width,border-color] checked:border-[7px] checked:border-g-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25"
          >
          <span class="min-w-0 flex-1">
            <span class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[19px] font-bold leading-[normal] text-ink">Per km</span>
              <BaseTag
                v-if="tagFor('per-km')"
                :tone="tagFor('per-km')!.tone"
              >{{ tagFor('per-km')!.label }}</BaseTag>
            </span>
            <span class="mt-1 block text-[15px] text-soft">Based on road distance from Google Maps</span>
          </span>
        </label>
        <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div
            v-for="field in [
              { key: 'startFee' as const, label: 'Starting fee' },
              { key: 'perKm' as const, label: 'Per km' },
              { key: 'minFee' as const, label: 'Never less than' },
            ]"
            :key="field.key"
          >
            <label
              :for="`delivery-${field.key}`"
              class="mb-[7px] block text-label leading-[normal] text-ink"
            >{{ field.label }}</label>
            <div :class="[moneyField, errors[field.key] ? 'border-danger-solid' : 'border-field']">
              <span class="text-faint">KSh</span>
              <input
                :id="`delivery-${field.key}`"
                :value="draft[field.key] ?? ''"
                type="number"
                inputmode="numeric"
                min="0"
                :class="moneyInput"
                :aria-invalid="errors[field.key] ? 'true' : undefined"
                :aria-describedby="errors[field.key] ? `delivery-${field.key}-error` : undefined"
                @input="setNumber(field.key, $event)"
              >
            </div>
            <p
              v-if="errors[field.key]"
              :id="`delivery-${field.key}-error`"
              class="mt-1.5 text-caption text-danger"
            >
              {{ errors[field.key] }}
            </p>
          </div>
          <BaseSelect
            id="per-km-max"
            v-model="perKmMax"
            label="Longest delivery"
            :options="DISTANCES"
          >
            <template #option="{ option }">
              {{ option }} km
            </template>
          </BaseSelect>
        </div>
      </section>
    </div>

    <div class="relative mt-5 overflow-x-auto rounded-card border border-line bg-surface">
      <table class="w-full min-w-[340px] text-left">
        <caption class="sr-only">
          What customers pay by road distance
        </caption>
        <thead class="bg-table-head">
          <tr class="h-[52px] border-b border-line text-xs uppercase tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="w-[21%] pl-5 font-bold"
            >
              Road distance
            </th>
            <th
              scope="col"
              class="w-[16%] font-bold"
            >
              Flat
            </th>
            <th
              scope="col"
              class="pr-4 font-bold"
            >
              Per km
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in preview"
            :key="row.km"
            class="h-[58px] border-b border-line text-[15px] last:border-0"
          >
            <th
              scope="row"
              class="pl-5 font-bold text-ink"
            >
              {{ row.km }} km
            </th>
            <td class="whitespace-nowrap pr-3 text-ink">
              {{ formatKsh(row.flat) }}
            </td>
            <td class="pr-4 font-bold text-g-700">
              {{ formatKsh(row.perKm) }}{{ row.minimum ? ' (minimum)' : '' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-5 flex flex-col gap-4 rounded-panel border border-line bg-surface p-5 md:flex-row md:items-center sm:px-6">
      <div class="flex-1">
        <p class="text-base font-bold leading-[normal] text-ink">
          Delivery fees always go to Koko
        </p>
        <p class="mt-1 text-[15px] leading-[1.4] text-soft">
          Customers see the fee at checkout before they pay. Changing what's live is sent to Martin Koko for approval.
        </p>
      </div>
      <div class="flex gap-3">
        <BaseButton
          variant="secondary"
          size="md"
          class="flex-1 whitespace-nowrap px-4 text-[15px] sm:px-5 md:flex-none"
          @click="discard"
        >
          Discard
        </BaseButton>
        <BaseButton
          size="md"
          class="flex-[1.4] whitespace-nowrap px-4 text-[15px] sm:px-6 md:flex-none"
          :loading="sending"
          @click="send"
        >
          Send for approval
        </BaseButton>
      </div>
    </div>
  </div>
</template>
