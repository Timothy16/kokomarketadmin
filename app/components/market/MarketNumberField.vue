<script setup lang="ts">
/**
 * Small number box for settings: "KSh 0.10" (prefix, value on the right) or "5 min" (value, unit on
 * the right). Labelled by its setting row (`labelledby`). Empty or invalid input shows the row error.
 */
const props = withDefaults(
  defineProps<{
    id: string
    labelledby: string
    prefix?: string
    suffix?: string
    step?: number
    error?: string
    wide?: boolean
    /** Show this many decimals when not typing, e.g. 2 → "0.10". */
    decimals?: number
    /** Read-only (the admin can't change this setting). */
    disabled?: boolean
  }>(),
  { prefix: '', suffix: '', step: 1, error: '', wide: false, decimals: undefined, disabled: false },
)

const model = defineModel<number | null>({ required: true })

const focused = ref(false)
const shown = computed(() => {
  if (model.value === null || model.value === undefined) return ''
  return props.decimals !== undefined && !focused.value ? model.value.toFixed(props.decimals) : String(model.value)
})

function onInput(event: Event) {
  const raw = (event.target as HTMLInputElement).value.trim()
  model.value = raw === '' ? null : Number(raw)
}
const describedBy = computed(() => (props.error ? `${props.id}-error` : undefined))
</script>

<template>
  <div class="shrink-0">
    <div
      class="flex h-12 items-center gap-2 rounded-input border px-4 transition-[border-color,box-shadow] focus-within:border-g-500 focus-within:shadow-focus"
      :class="[error ? 'border-danger-solid' : 'border-field', wide ? 'w-[150px] sm:w-[174px]' : 'w-[120px] sm:w-[150px]', disabled ? 'bg-chip' : 'bg-surface']"
    >
      <span
        v-if="prefix"
        class="text-sm leading-[normal] text-faint"
        aria-hidden="true"
      >{{ prefix }}</span>
      <input
        :id="id"
        :value="shown"
        type="number"
        inputmode="decimal"
        :step="step"
        min="0"
        :disabled="disabled"
        :aria-labelledby="labelledby"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        class="min-w-0 flex-1 bg-transparent text-base font-semibold leading-[normal] text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none disabled:cursor-not-allowed"
        :class="prefix ? 'text-right' : ''"
        @input="onInput"
        @focus="focused = true"
        @blur="focused = false"
      >
      <span
        v-if="suffix"
        class="text-sm leading-[normal] text-faint"
      >{{ suffix }}</span>
    </div>
    <p
      v-if="error"
      :id="`${id}-error`"
      class="mt-1.5 max-w-[174px] text-caption leading-[1.35] text-danger"
    >
      {{ error }}
    </p>
  </div>
</template>
