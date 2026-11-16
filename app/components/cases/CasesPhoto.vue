<script setup lang="ts">
/** Evidence photo (or a refund line's thumbnail). Shows a grey image tile until the file exists. */
const props = withDefaults(defineProps<{ src: string, alt: string, size?: 'md' | 'sm' }>(), { size: 'md' })

const { failed, imageRef, onError } = useImageFallback(() => props.src)
const SIZES = { md: 'h-[72px] w-24', sm: 'size-[38px]' } as const
const PIXELS = { md: { width: 96, height: 72 }, sm: { width: 38, height: 38 } } as const
</script>

<template>
  <span
    class="grid shrink-0 place-items-center overflow-hidden bg-chip text-faint"
    :class="[SIZES[size], size === 'md' ? 'rounded-card' : 'rounded-sm']"
  >
    <NuxtImg
      v-if="!failed"
      ref="imageRef"
      :src="src"
      :alt="alt"
      :width="PIXELS[size].width"
      :height="PIXELS[size].height"
      densities="x1 x2"
      class="size-full object-cover"
      @error="onError"
    />
    <template v-else>
      <IconImage :size="size === 'md' ? 22 : 16" />
      <span class="sr-only">{{ alt }}</span>
    </template>
  </span>
</template>
