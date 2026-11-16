<script setup lang="ts">
import type { RideStep } from '~/composables/useRiders'

/** Four segments (To shop · At shop · To customer · Delivered); `step` of them are green. */
defineProps<{ step: RideStep }>()
</script>

<template>
  <div>
    <div
      class="grid grid-cols-4 gap-1.5"
      role="img"
      :aria-label="step ? `Ride step ${step} of 4: ${RIDE_STEPS[step - 1]}` : 'Not on a ride'"
    >
      <span
        v-for="(_, index) in RIDE_STEPS"
        :key="index"
        class="h-1.5 rounded-full"
        :class="index < step ? 'bg-g-500' : 'bg-line'"
      />
    </div>
    <div
      class="mt-2 grid grid-cols-4 gap-1.5 text-xs leading-[normal] text-soft sm:text-[13px] xl:text-xs 2xl:text-[13px]"
      aria-hidden="true"
    >
      <span
        v-for="(label, index) in RIDE_STEPS"
        :key="label"
        class="whitespace-nowrap"
        :class="index === 3 ? 'text-right' : ''"
      >{{ label }}</span>
    </div>
  </div>
</template>
