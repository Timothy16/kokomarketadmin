<script setup lang="ts">
import type { ShopLogoInfo } from '~/composables/useShops'

/** Shop logo: the image, or its initials on a coloured circle until there is one. */
type Size = 'sm' | 'md' | 'lg' | 'xl'
const props = withDefaults(defineProps<{ logo: ShopLogoInfo, size?: Size }>(), { size: 'md' })

const SIZES: Record<Size, string> = { sm: 'size-[34px] text-[8px]', md: 'size-[38px] text-[9px]', lg: 'size-[42px] text-[10px]', xl: 'size-[72px] text-sm' }
const PIXELS: Record<Size, number> = { sm: 34, md: 38, lg: 42, xl: 72 }

const { failed, imageRef, onError } = useImageFallback(() => props.logo.src ?? '')
const showImage = computed(() => !!props.logo.src && !failed.value)

const TONES = {
  brown: 'bg-warning text-white',
  green: 'bg-g-700 text-white',
  dark: 'bg-g-900 text-white',
  amber: 'bg-warning-solid text-g-900',
  red: 'bg-danger-solid text-white',
  navy: 'bg-ink text-warning-solid',
} as const
</script>

<template>
  <span
    class="grid shrink-0 place-items-center overflow-hidden rounded-full font-extrabold tracking-[0.02em]"
    :class="[SIZES[size], showImage ? '' : TONES[logo.tone ?? 'green']]"
    aria-hidden="true"
  >
    <NuxtImg
      v-if="showImage"
      ref="imageRef"
      :src="logo.src"
      alt=""
      :width="PIXELS[size]"
      :height="PIXELS[size]"
      densities="x1 x2"
      class="size-full object-contain"
      @error="onError"
    />
    <template v-else>{{ logo.initials }}</template>
  </span>
</template>
