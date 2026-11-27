<script setup lang="ts">
import type { DeliveryPricingType, FlatDeliveryPricing, PerKmDeliveryPricing } from '#shared/types/admin-api'

/**
 * Delivery pricing (Kenya): flat fee or per km. "Save and make live" sends the chosen option (PUT) and
 * customers pay it at once. The table is the API's summary of the saved prices.
 */
const { pricing, pending, error, refresh, canEdit, save } = useDeliveryPricing()
const { show: toast } = useToast()

const FIELDS = ['flatFee', 'flatMaxKm', 'startFee', 'perKm', 'minFee', 'perKmMaxKm'] as const
type Field = typeof FIELDS[number]
type Draft = { mode: DeliveryPricingType } & Record<Field, number | null>
const EMPTY: Draft = { mode: 'flat', flatFee: null, flatMaxKm: null, startFee: null, perKm: null, minFee: null, perKmMaxKm: null }
const errors = reactive<Partial<Record<Field, string>>>({})

const units = computed(() => pricing.value?.minorUnits ?? 2)
const LABELS: Record<DeliveryPricingType, string> = { flat: 'Flat fee', per_km: 'Per km' }

const saved = computed<Draft>(() => {
  const settings = pricing.value
  if (!settings) return EMPTY
  const money = (minor: string) => fromMinor(minor, settings.minorUnits)
  return {
    mode: settings.activeType ?? 'flat',
    flatFee: money(settings.flat.feeMinor),
    flatMaxKm: Number(settings.flat.maxDistanceKm),
    startFee: money(settings.perKm.startingFeeMinor),
    perKm: money(settings.perKm.perKmMinor),
    minFee: money(settings.perKm.minimumFeeMinor),
    perKmMaxKm: Number(settings.perKm.maxDistanceKm),
  }
})
/** Only what the admin changed; the cards show the saved prices with these on top (same on server and browser). */
const edits = ref<Partial<Draft>>({})
const draft = computed<Draft>(() => ({ ...saved.value, ...edits.value }))
const setMode = (mode: DeliveryPricingType) => (edits.value.mode = mode)

function discard() {
  edits.value = {}
  for (const key of FIELDS) errors[key] = undefined
}

/** Something to save: another option, other numbers, or nothing is live yet. */
const changed = computed(() => {
  const settings = pricing.value
  if (!settings) return false
  if (!settings.activeType || draft.value.mode !== settings.activeType) return true
  const keys: Field[] = draft.value.mode === 'flat' ? ['flatFee', 'flatMaxKm'] : ['startFee', 'perKm', 'minFee', 'perKmMaxKm']
  return keys.some(key => draft.value[key] !== saved.value[key])
})

const DISTANCES = ['5', '8', '10', '12', '15']
/** The usual choices, plus the saved distance if it's another one. */
const distanceOptions = (km: number | null) => km === null || DISTANCES.includes(String(km))
  ? DISTANCES
  : [...DISTANCES, String(km)].sort((a, b) => Number(a) - Number(b))
const flatMax = computed({
  get: () => String(draft.value.flatMaxKm ?? 12),
  set: (value: string) => (edits.value.flatMaxKm = Number(value)),
})
const perKmMax = computed({
  get: () => String(draft.value.perKmMaxKm ?? 12),
  set: (value: string) => (edits.value.perKmMaxKm = Number(value)),
})

const rows = computed(() => {
  const settings = pricing.value
  if (!settings) return []
  return settings.summary.map(row => ({
    km: row.distanceKm,
    flat: fromMinor(row.flatFeeMinor, settings.minorUnits),
    perKm: fromMinor(row.perKmFeeMinor, settings.minorUnits),
    minimum: row.perKmFeeMinor === settings.perKm.minimumFeeMinor,
  }))
})

function validate() {
  const fields: Field[] = draft.value.mode === 'flat' ? ['flatFee'] : ['startFee', 'perKm', 'minFee']
  for (const key of FIELDS) errors[key] = undefined
  for (const key of fields) {
    const value = draft.value[key]
    if (value === null || Number.isNaN(value) || value <= 0) errors[key] = 'Enter an amount above 0.'
  }
  return fields.every(key => !errors[key])
}

// ——— Save ———
const confirmOpen = ref(false)
const saving = ref(false)
const saveError = ref('')

function askToSave() {
  if (!validate()) return
  saveError.value = ''
  confirmOpen.value = true
}

function body(): FlatDeliveryPricing | PerKmDeliveryPricing {
  const money = (amount: number | null) => toMinor(amount ?? 0, units.value)
  const d = draft.value
  return d.mode === 'flat'
    ? { type: 'flat', maxDistanceKm: String(d.flatMaxKm ?? 12), feeMinor: money(d.flatFee) }
    : {
        type: 'per_km',
        maxDistanceKm: String(d.perKmMaxKm ?? 12),
        startingFeeMinor: money(d.startFee),
        perKmMinor: money(d.perKm),
        minimumFeeMinor: money(d.minFee),
      }
}

async function confirmSave() {
  const label = LABELS[draft.value.mode]
  saving.value = true
  const result = await save(body())
  saving.value = false
  if (!result.ok) {
    saveError.value = result.message
    return
  }
  // The PUT sent back the saved prices: show them as they are now.
  discard()
  confirmOpen.value = false
  toast(`Delivery pricing saved. ${label} is live.`)
}

const moneyField = 'flex h-[52px] items-center gap-3 rounded-input border bg-surface px-4 transition-[border-color,box-shadow] focus-within:border-g-500 focus-within:shadow-focus has-[:disabled]:bg-chip'
const moneyInput = 'min-w-0 flex-1 bg-transparent text-base font-semibold leading-[normal] text-ink outline-none [appearance:textfield] disabled:cursor-not-allowed [&::-webkit-inner-spin-button]:appearance-none'
const radio = 'mt-1 size-[22px] shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-field bg-surface transition-[border-width,border-color] checked:border-[7px] checked:border-g-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25 disabled:cursor-not-allowed'
function setNumber(key: Field, event: Event) {
  const raw = (event.target as HTMLInputElement).value.trim()
  edits.value[key] = raw === '' ? null : Number(raw)
}
const PER_KM_FIELDS = [
  { key: 'startFee', label: 'Starting fee' },
  { key: 'perKm', label: 'Per km' },
  { key: 'minFee', label: 'Never less than' },
] as const
</script>

<template>
  <div>
    <div
      v-if="error && !pricing"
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

    <template v-else-if="!pricing">
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div
          v-for="card in 2"
          :key="card"
          class="rounded-panel border-[1.5px] border-line bg-surface p-5 sm:p-6"
        >
          <div class="flex items-start gap-3">
            <BaseSkeleton
              circle
              class="mt-1 size-[22px] shrink-0"
            />
            <div class="flex-1">
              <BaseSkeleton class="h-5 w-28" />
              <BaseSkeleton class="mt-2 h-4 w-52 max-w-full" />
            </div>
          </div>
          <BaseSkeleton class="mt-6 h-4 w-24" />
          <BaseSkeleton class="mt-2 h-[52px] w-full rounded-input" />
          <BaseSkeleton class="mt-5 h-4 w-36" />
          <BaseSkeleton class="mt-2 h-[52px] w-full rounded-input" />
        </div>
      </div>
      <div class="mt-5 rounded-card border border-line bg-surface">
        <div class="h-[52px] border-b border-line bg-table-head" />
        <div
          v-for="row in 5"
          :key="row"
          class="flex h-[58px] items-center gap-8 border-b border-line px-5 last:border-0"
        >
          <BaseSkeleton class="h-4 w-12" />
          <BaseSkeleton class="h-4 w-16" />
          <BaseSkeleton class="h-4 w-20" />
        </div>
      </div>
      <p
        class="sr-only"
        role="status"
      >
        Loading delivery pricing…
      </p>
    </template>

    <template v-else>
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <!-- Flat fee -->
        <section
          class="rounded-panel border-[1.5px] bg-surface p-5 transition-colors sm:p-6"
          :class="draft.mode === 'flat' ? 'border-g-500 shadow-focus' : 'border-line'"
        >
          <label class="flex cursor-pointer items-start gap-3">
            <input
              type="radio"
              name="delivery-mode"
              value="flat"
              :checked="draft.mode === 'flat'"
              :disabled="!canEdit"
              :class="radio"
              @change="setMode('flat')"
            >
            <span class="min-w-0 flex-1">
              <span class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-[19px] font-bold leading-[normal] text-ink">Flat fee</span>
                <BaseTag
                  v-if="pricing.activeType === 'flat'"
                  tone="success"
                >Live now</BaseTag>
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
              <div :class="[moneyField, errors.flatFee ? 'border-danger-solid' : 'border-field']">
                <span class="text-faint">KSh</span>
                <input
                  id="flat-fee"
                  :value="draft.flatFee ?? ''"
                  type="number"
                  inputmode="numeric"
                  min="0"
                  :disabled="!canEdit"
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
              :options="distanceOptions(draft.flatMaxKm)"
              :disabled="!canEdit"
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
          :class="draft.mode === 'per_km' ? 'border-g-500 shadow-focus' : 'border-line'"
        >
          <label class="flex cursor-pointer items-start gap-3">
            <input
              type="radio"
              name="delivery-mode"
              value="per_km"
              :checked="draft.mode === 'per_km'"
              :disabled="!canEdit"
              :class="radio"
              @change="setMode('per_km')"
            >
            <span class="min-w-0 flex-1">
              <span class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-[19px] font-bold leading-[normal] text-ink">Per km</span>
                <BaseTag
                  v-if="pricing.activeType === 'per_km'"
                  tone="success"
                >Live now</BaseTag>
              </span>
              <span class="mt-1 block text-[15px] text-soft">Based on road distance from Google Maps</span>
            </span>
          </label>
          <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div
              v-for="field in PER_KM_FIELDS"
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
                  :disabled="!canEdit"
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
              :options="distanceOptions(draft.perKmMaxKm)"
              :disabled="!canEdit"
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
            What customers pay by road distance, with the saved prices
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
              v-for="row in rows"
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
            Customers see the fee at checkout before they pay.
            <template v-if="!canEdit">
              You can see delivery pricing but not change it.
            </template>
            <template v-else-if="!pricing.activeType">
              Nothing is live yet: choose an option and save it.
            </template>
            <template v-else>
              Saving makes the chosen option live straight away.
            </template>
          </p>
        </div>
        <div
          v-if="canEdit"
          class="flex gap-3"
        >
          <BaseButton
            variant="secondary"
            size="md"
            class="flex-1 whitespace-nowrap px-4 text-[15px] sm:px-5 md:flex-none"
            :disabled="!changed"
            @click="discard"
          >
            Discard
          </BaseButton>
          <BaseButton
            size="md"
            class="flex-[1.4] whitespace-nowrap px-4 text-[15px] sm:px-6 md:flex-none"
            :disabled="!changed"
            @click="askToSave"
          >
            Save and make live
          </BaseButton>
        </div>
      </div>
    </template>

    <BaseModal
      v-model:open="confirmOpen"
      :title="`Make ${LABELS[draft.mode]} live?`"
      description="Customers pay this delivery fee from now on. The other option is kept but not used."
    >
      <p
        v-if="saveError"
        class="text-caption text-danger"
        role="alert"
      >
        {{ saveError }}
      </p>
      <template #footer>
        <BaseButton
          variant="secondary"
          class="flex-1"
          @click="confirmOpen = false"
        >
          Cancel
        </BaseButton>
        <BaseButton
          class="flex-1"
          :loading="saving"
          @click="confirmSave"
        >
          Make live
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
