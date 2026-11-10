<script setup lang="ts">
import type { AvatarTone } from '~/composables/useAdmins'

/** Round photo, or the first letter on a tinted circle until the photo exists. */
const props = withDefaults(
  defineProps<{ name: string, src?: string, tone?: AvatarTone, size?: 'sm' | 'md' | 'lg' }>(),
  { src: '', tone: 'green', size: 'md' },
)

const { failed, imageRef, onError } = useImageFallback(() => props.src)
const showImage = computed(() => !!props.src && !failed.value)

const TONES: Record<AvatarTone, string> = {
  purple: 'bg-duplicate-bg text-duplicate',
  blue: 'bg-info-bg text-info',
  red: 'bg-danger-bg text-danger',
  green: 'bg-success-bg text-success',
  amber: 'bg-warning-bg text-warning',
}
const SIZES = { sm: 'size-[38px] text-sm', md: 'size-10 text-[15px]', lg: 'size-[46px] text-lg' } as const
const PIXELS = { sm: 38, md: 40, lg: 46 } as const
</script>

<template>
  <span
    class="relative grid shrink-0 place-items-center overflow-hidden rounded-full font-bold"
    :class="[SIZES[size], showImage ? 'bg-chip' : TONES[tone]]"
    aria-hidden="true"
  >
    <NuxtImg
      v-if="showImage"
      ref="imageRef"
      :src="src"
      alt=""
      :width="PIXELS[size]"
      :height="PIXELS[size]"
      densities="x1 x2"
      class="size-full object-cover"
      @error="onError"
    />
    <template v-else>{{ name.charAt(0).toUpperCase() }}</template>
  </span>
</template>
