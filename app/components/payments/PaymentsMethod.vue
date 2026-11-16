<script setup lang="ts">
import type { PayMethod } from '~/composables/usePayments'

/**
 * Small payment-method badge: KSH balance, M-Pesa, card, NGN, USDT, USDC, points, GTBank, Kokosend.
 * Decorative: the method's name is always written next to it.
 */
const props = withDefaults(defineProps<{ method: PayMethod, size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })

const SIZES = { sm: 'size-5', md: 'size-7', lg: 'size-[30px]' } as const
// Short codes (KSH, NGN, PT) / long words (M-PESA, GTBank) / a single symbol (₮, $).
const TEXT = { sm: { code: 'text-[7px]', word: 'text-[5px]', symbol: 'text-xs' }, md: { code: 'text-[8.5px]', word: 'text-[6px]', symbol: 'text-[15px]' }, lg: { code: 'text-[9px]', word: 'text-[6.5px]', symbol: 'text-base' } } as const
const LOOK: Record<Exclude<PayMethod, 'kokosend' | 'card'>, { bg: string, text: string, round: boolean }> = {
  balance: { bg: 'bg-pay-kokosend', text: 'KSH', round: false },
  mpesa: { bg: 'bg-pay-mpesa', text: 'M-PESA', round: true },
  naira: { bg: 'bg-pay-naira', text: 'NGN', round: false },
  usdt: { bg: 'bg-pay-usdt', text: '₮', round: true },
  usdc: { bg: 'bg-pay-usdc', text: '$', round: true },
  points: { bg: 'bg-pay-points', text: 'PT', round: false },
  gtbank: { bg: 'bg-pay-gtbank', text: 'GTBank', round: false },
}
const look = computed(() => (props.method === 'kokosend' || props.method === 'card' ? undefined : LOOK[props.method]))
const label = computed(() => (props.method === 'balance' && props.size === 'sm' ? 'KS' : look.value?.text))
const textClass = computed(() => {
  const kind = props.method === 'usdt' || props.method === 'usdc' ? 'symbol' : props.method === 'mpesa' || props.method === 'gtbank' ? 'word' : 'code'
  return TEXT[props.size][kind]
})
</script>

<template>
  <span
    v-if="method === 'kokosend'"
    class="grid shrink-0 place-items-center"
    :class="SIZES[size]"
    aria-hidden="true"
  >
    <NuxtImg
      src="/images/demo/logo-mark-green.png"
      alt=""
      width="22"
      height="22"
      densities="x1 x2"
      class="size-[78%] object-contain"
    />
  </span>
  <span
    v-else-if="method === 'card'"
    class="grid shrink-0 place-items-center rounded-[7px] bg-pay-card text-white"
    :class="SIZES[size]"
    aria-hidden="true"
  >
    <IconCard :size="size === 'sm' ? 12 : 15" />
  </span>
  <span
    v-else-if="look"
    class="grid shrink-0 place-items-center overflow-hidden font-extrabold leading-none tracking-[-0.02em] text-white"
    :class="[SIZES[size], textClass, look.bg, look.round ? 'rounded-full' : 'rounded-[7px]']"
    aria-hidden="true"
  >{{ label }}</span>
</template>
