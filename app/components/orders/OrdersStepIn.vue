<script setup lang="ts">
/** "Step in" actions: designed, but the API doesn't have them yet (Coming soon). */
const ACTIONS = [
  { label: 'Change rider', icon: 'bike' },
  { label: 'Message customer', icon: 'send' },
  { label: 'Credit wallet', icon: 'refresh' },
  { label: 'Cancel order', icon: 'x', danger: true },
  { label: 'Mark delivered for Shop', icon: 'package' },
] as const
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="step-in-heading"
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2
        id="step-in-heading"
        class="text-[17px] font-bold leading-[normal] text-ink"
      >
        Step in
      </h2>
      <BaseTag tone="warning">
        Coming soon
      </BaseTag>
    </div>
    <div class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      <button
        v-for="action in ACTIONS"
        :key="action.label"
        type="button"
        disabled
        class="flex h-[42px] cursor-not-allowed items-center justify-center gap-2 rounded-input border border-line bg-table-head text-[15px] font-bold leading-[normal] text-faint"
      >
        <IconBike
          v-if="action.icon === 'bike'"
          :size="16"
        />
        <IconSend v-else-if="action.icon === 'send'" />
        <IconRefresh
          v-else-if="action.icon === 'refresh'"
          :size="16"
        />
        <IconX
          v-else-if="action.icon === 'x'"
          :size="16"
        />
        <IconPackage v-else />
        {{ action.label }}
      </button>
    </div>
  </section>
</template>
