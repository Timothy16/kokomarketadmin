<script setup lang="ts">
type Tone = 'warning' | 'danger' | 'neutral' | 'success' | 'brand' | 'gold' | 'info' | 'duplicate'

withDefaults(defineProps<{ tone?: Tone, size?: 'sm' | 'md' | 'lg' }>(), { tone: 'neutral', size: 'md' })

const toneClass: Record<Tone, string> = {
  warning: 'bg-warning-bg text-warning',
  danger: 'bg-danger-bg text-danger',
  neutral: 'bg-neutral-bg text-neutral',
  success: 'bg-success-bg text-success',
  brand: 'bg-g-50 text-g-700',
  // Owner's "Super admin" tag only (CLAUDE.md colour rules).
  gold: 'bg-gold-bg text-gold',
  info: 'bg-info-bg text-info',
  // Paid twice / duplicate (purple).
  duplicate: 'bg-duplicate-bg text-duplicate',
}
// lg: chips in dense tables (activity log module), 13px.
const SIZES = { sm: 'h-[18px] px-1.5 text-[10.5px]', md: 'h-[22px] px-[9px] text-badge', lg: 'h-6 px-2.5 text-label' } as const
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-badge font-bold leading-none"
    :class="[toneClass[tone], SIZES[size]]"
  ><slot /></span>
</template>
