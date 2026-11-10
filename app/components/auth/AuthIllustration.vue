<script setup lang="ts">
/**
 * Decorative illustration beside the auth card (desktop only).
 * Shows a light tile of the same size until the image file is added.
 */
const props = defineProps<{ src: string, width: number, height: number }>()

const { failed, imageRef, onError } = useImageFallback(() => props.src)
const isSvg = computed(() => props.src.endsWith('.svg'))
</script>

<template>
  <div
    class="hidden min-w-0 max-w-auth-art flex-1 lg:block"
    aria-hidden="true"
  >
    <svg
      v-if="failed"
      :viewBox="`0 0 ${width} ${height}`"
      class="h-auto w-full"
    >
      <rect
        :width="width"
        :height="height"
        rx="32"
        class="fill-g-50/70"
      />
    </svg>
    <NuxtImg
      v-else
      ref="imageRef"
      :src="src"
      alt=""
      :width="width"
      :height="height"
      :densities="isSvg ? undefined : 'x1 x2'"
      loading="lazy"
      class="h-auto w-full"
      @error="onError"
    />
  </div>
</template>
