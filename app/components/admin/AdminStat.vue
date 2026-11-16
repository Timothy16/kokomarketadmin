<script setup lang="ts">
/**
 * KPI card: label, big amount, note. `tone` colours the amount (amber = held / not through,
 * green = Koko earned). `dark` is the "Owed now" card on a shop's ledger.
 */
withDefaults(defineProps<{
  label: string
  value: string
  note: string
  tone?: 'ink' | 'warning' | 'brand'
  dark?: boolean
}>(), { tone: 'ink', dark: false })

const TONES = { ink: 'text-ink', warning: 'text-warning', brand: 'text-g-700' } as const
</script>

<template>
  <li
    class="min-w-0 rounded-card px-4 py-4 md:px-5 md:py-[18px]"
    :class="dark ? 'bg-g-900' : 'border border-line bg-surface'"
  >
    <p
      class="flex items-center gap-2 text-sm leading-[normal] md:text-[15px]"
      :class="dark ? 'text-muted-dark' : 'text-soft'"
    >
      <slot name="icon" />{{ label }}
    </p>
    <p
      class="mt-2.5 truncate text-[22px] font-extrabold leading-none tracking-[-0.035em] md:text-kpi md:leading-none"
      :class="dark ? 'text-white' : TONES[tone]"
    >
      {{ value }}
    </p>
    <p
      class="mt-2.5 text-[13px] leading-[1.35] md:text-sm"
      :class="dark ? 'text-muted-dark' : 'text-soft'"
    >
      {{ note }}
    </p>
  </li>
</template>
