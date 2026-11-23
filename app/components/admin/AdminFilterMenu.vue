<script setup lang="ts" generic="T extends string">
/**
 * A working filter: "All admins ▾" opens a list, the picked choice shows on the button.
 * Same look as AdminFilterButton (display-only filters on screens without an API yet).
 */
const props = defineProps<{
  /** What it filters, for screen readers: "Admin". */
  name: string
  options: readonly { value: T, label: string }[]
}>()

const model = defineModel<T>({ required: true })
const current = computed(() => props.options.find(option => option.value === model.value) ?? props.options[0])

function pick(value: T, close: (returnFocus?: boolean) => void) {
  model.value = value
  close(true)
}
</script>

<template>
  <BasePopover :label="`${name}: ${current?.label ?? ''}`">
    <template #trigger="{ open }">
      <span
        class="flex h-10 w-full shrink-0 items-center gap-2 whitespace-nowrap rounded-input border bg-surface px-3.5 sm:w-auto text-[15px] font-semibold leading-[normal] text-ink transition-colors hover:bg-g-25"
        :class="open ? 'border-g-500' : 'border-line'"
      >
        <span
          v-if="$slots.icon"
          class="text-soft"
          aria-hidden="true"
        ><slot name="icon" /></span>
        <span class="min-w-0 flex-1 truncate">{{ current?.label }}</span>
        <IconChevronDown
          :size="16"
          class="text-soft transition-transform"
          :class="{ 'rotate-180': open }"
        />
      </span>
    </template>

    <template #default="{ close }">
      <ul
        class="max-h-[320px] overflow-y-auto sm:min-w-[220px]"
        :aria-label="name"
      >
        <li
          v-for="option in options"
          :key="option.value"
        >
          <button
            type="button"
            class="flex w-full items-center justify-between gap-3 rounded-sm sm:whitespace-nowrap px-3 py-2.5 text-left text-[15px] leading-[normal] transition-colors hover:bg-g-25 focus-visible:bg-g-25 focus-visible:outline-none"
            :class="option.value === model ? 'font-semibold text-g-700' : 'text-ink'"
            :aria-pressed="option.value === model"
            @click="pick(option.value, close)"
          >
            {{ option.label }}
            <IconCheck
              v-if="option.value === model"
              :size="16"
              class="shrink-0"
            />
          </button>
        </li>
      </ul>
    </template>
  </BasePopover>
</template>
