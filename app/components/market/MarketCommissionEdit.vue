<script setup lang="ts">
import type { ShopCommissionBody } from '#shared/types/admin-api'
import type { CommissionRow } from '~/composables/useMarketSettings'

/**
 * Edit a shop's commission: Default (follows the market rates) or Custom (its own delivery and pickup %).
 * The parent sends it; on an error the modal stays open and shows `apiError`.
 */
const props = defineProps<{ shop: CommissionRow | null, pending?: boolean, apiError?: string }>()
const emit = defineEmits<{ save: [body: ShopCommissionBody] }>()
const open = defineModel<boolean>('open', { default: false })

type Rate = ShopCommissionBody['type']
const type = ref<Rate | ''>('default')
const delivery = ref('')
const pickup = ref('')
const errors = reactive({ delivery: '', pickup: '' })

watch(open, (isOpen) => {
  const shop = props.shop
  if (!isOpen || !shop) return
  const custom = shop.type === 'custom'
  type.value = custom ? 'custom' : 'default'
  delivery.value = String(custom ? shop.delivery : DEFAULT_COMMISSION.delivery)
  pickup.value = String(custom ? shop.pickup : DEFAULT_COMMISSION.pickup)
  errors.delivery = ''
  errors.pickup = ''
})

/** 0 to 100, up to 2 decimals; null when it isn't. */
function percent(value: string) {
  const text = value.trim().replace(',', '.')
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return null
  const number = Number(text)
  return number <= 100 ? number : null
}

const RANGE_ERROR = 'Enter a percentage from 0 to 100 (up to 2 decimals).'
const example = computed(() => {
  const d = type.value === 'custom' ? percent(delivery.value) : DEFAULT_COMMISSION.delivery
  const p = type.value === 'custom' ? percent(pickup.value) : DEFAULT_COMMISSION.pickup
  if (d === null || p === null) return ''
  return `A KSh 1,000 meal: ${formatKsh(1000 * (1 + d / 100))} for delivery, ${formatKsh(1000 * (1 + p / 100))} for pickup. The shop still gets KSh 1,000.`
})

function save() {
  const shop = props.shop
  if (!shop) return
  if (type.value !== 'custom') {
    if (shop.type === 'default') open.value = false
    else emit('save', { type: 'default' })
    return
  }
  const d = percent(delivery.value)
  const p = percent(pickup.value)
  errors.delivery = d === null ? RANGE_ERROR : ''
  errors.pickup = p === null ? RANGE_ERROR : ''
  if (d === null || p === null) return
  if (shop.type === 'custom' && shop.delivery === d && shop.pickup === p) {
    open.value = false
    return
  }
  emit('save', { type: 'custom', deliveryPercent: d, pickupPercent: p })
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Commission for ${shop?.name ?? 'this shop'}`"
    :description="shop?.sub"
  >
    <div
      role="group"
      @keydown.enter.prevent="save"
    >
      <fieldset>
        <legend class="sr-only">
          Rate
        </legend>
        <div class="grid grid-cols-1 gap-2.5">
          <BaseRadioCard
            v-model="type"
            name="commission-type"
            value="default"
            :label="`Default · follows market rates: ${DEFAULT_COMMISSION.delivery}% delivery, ${DEFAULT_COMMISSION.pickup}% pickup`"
            dot
          />
          <BaseRadioCard
            v-model="type"
            name="commission-type"
            value="custom"
            label="Custom · a deal for this shop"
            dot
          />
        </div>
      </fieldset>

      <div
        v-if="type === 'custom'"
        class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <BaseInput
          id="commission-delivery"
          v-model="delivery"
          label="Delivery %"
          inputmode="decimal"
          autocomplete="off"
          compact
          :error="errors.delivery"
        >
          <template #trailing>
            <span
              class="px-2.5 text-[15px] text-soft"
              aria-hidden="true"
            >%</span>
          </template>
        </BaseInput>
        <BaseInput
          id="commission-pickup"
          v-model="pickup"
          label="Pickup %"
          inputmode="decimal"
          autocomplete="off"
          compact
          :error="errors.pickup"
        >
          <template #trailing>
            <span
              class="px-2.5 text-[15px] text-soft"
              aria-hidden="true"
            >%</span>
          </template>
        </BaseInput>
      </div>

      <p
        v-if="example"
        class="mt-4 flex items-start gap-2.5 rounded-input bg-g-50 px-3.5 py-3 text-sm leading-[1.45] text-ink"
        aria-live="polite"
      >
        <IconInfo
          :size="16"
          class="mt-0.5 shrink-0 text-g-700"
        />
        {{ example }}
      </p>

      <p
        v-if="apiError"
        class="mt-3 text-caption text-danger"
        role="alert"
      >
        {{ apiError }}
      </p>
    </div>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1 sm:max-w-[200px]"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending"
        @click="save"
      >
        Save rate
      </BaseButton>
    </template>
  </BaseModal>
</template>
