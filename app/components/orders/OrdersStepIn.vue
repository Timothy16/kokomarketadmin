<script setup lang="ts">
/** "Step in" actions. Only Cancel order is designed; the others are display-only (TODO). */
defineEmits<{ cancel: [] }>()

const button = 'flex h-[42px] items-center justify-center gap-2 rounded-input border text-[15px] font-bold leading-[normal] transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30'
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="step-in-heading"
  >
    <div class="flex items-baseline justify-between gap-3">
      <h2
        id="step-in-heading"
        class="text-[17px] font-bold leading-[normal] text-ink"
      >
        Step in
      </h2>
      <span class="text-[15px] leading-[normal] text-soft">Logged with your name</span>
    </div>
    <div class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      <button
        type="button"
        :class="[button, 'border-field bg-surface text-g-700 hover:bg-g-25']"
      >
        <IconBike :size="16" />
        Change rider
      </button>
      <button
        type="button"
        :class="[button, 'border-field bg-surface text-g-700 hover:bg-g-25']"
      >
        <IconSend />
        Message customer
      </button>
      <button
        type="button"
        :class="[button, 'border-field bg-surface text-g-700 hover:bg-g-25']"
      >
        <IconRefresh :size="16" />
        Credit wallet
      </button>
      <button
        type="button"
        :class="[button, 'border-danger-line bg-row-problem text-danger hover:bg-danger-bg']"
        @click="$emit('cancel')"
      >
        <IconX :size="16" />
        Cancel order
      </button>
      <button
        type="button"
        :class="[button, 'border-field bg-surface text-g-700 hover:bg-g-25']"
      >
        <IconPackage />
        Mark delivered for Shop
      </button>
    </div>
  </section>
</template>
