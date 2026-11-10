<script setup lang="ts">
import { DIAL_CODES, type Country } from '~/types/domain'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    error?: string
    /** Countries the code can switch between. One country = fixed prefix (vendor app: Kenya). */
    countries?: readonly Country[]
    /** 48 high instead of 54, for dense admin forms. */
    compact?: boolean
  }>(),
  { error: '', countries: () => ['Kenya'], compact: false },
)

/** Local number without the country code, e.g. "712 345 678". */
const model = defineModel<string>({ default: '' })
const country = defineModel<Country>('country', { default: 'Kenya' })

const canSwitch = computed(() => props.countries.length > 1)
</script>

<template>
  <div>
    <label
      :for="id"
      class="mb-[7px] block text-label leading-[normal] text-ink"
    >{{ label }}</label>
    <div
      class="flex overflow-hidden rounded-input border bg-surface transition-[border-color,box-shadow] duration-150 focus-within:shadow-focus"
      :class="[error ? 'border-danger-solid' : 'border-field focus-within:border-g-500', compact ? 'h-12' : 'h-[54px]']"
    >
      <span class="relative flex shrink-0 items-center gap-2 border-r border-field bg-g-25 pl-[14px] pr-3.5">
        <BaseFlag :country="country" />
        <span class="text-body font-semibold leading-[normal] text-ink">{{ DIAL_CODES[country] }}</span>
        <template v-if="canSwitch">
          <IconChevronDown
            :size="14"
            class="-ml-0.5 text-placeholder"
          />
          <!-- Invisible native select over the prefix: keyboard and screen-reader friendly. -->
          <select
            :id="`${id}-country`"
            v-model="country"
            class="absolute inset-0 cursor-pointer opacity-0"
            aria-label="Country code"
          >
            <option
              v-for="option in countries"
              :key="option"
              :value="option"
            >
              {{ option }} ({{ DIAL_CODES[option] }})
            </option>
          </select>
        </template>
        <span
          v-else
          class="sr-only"
        >{{ country }}</span>
      </span>
      <input
        :id="id"
        v-model="model"
        type="tel"
        inputmode="tel"
        autocomplete="tel-national"
        class="min-w-0 flex-1 bg-transparent px-4 text-base leading-[normal] text-ink outline-none placeholder:text-placeholder sm:text-[15.5px]"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? `${id}-error` : undefined"
        v-bind="$attrs"
      >
    </div>
    <p
      v-if="error"
      :id="`${id}-error`"
      class="mt-1.5 text-caption text-danger"
    >
      {{ error }}
    </p>
  </div>
</template>
