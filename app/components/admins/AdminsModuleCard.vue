<script setup lang="ts">
import type { ModuleInfo } from '~/composables/useAdminUsers'

/**
 * A module the new admin can get. Ticked = green border on g-25.
 * `locked`: grey with a lock. `forced` (Operations Manager): ticked and can't be changed.
 */
const props = withDefaults(
  defineProps<{ module: ModuleInfo, locked?: boolean, forced?: boolean, describedBy?: string }>(),
  { locked: false, forced: false, describedBy: undefined },
)
const model = defineModel<boolean>({ default: false })

const id = computed(() => `module-${props.module.key}`)
const checked = computed(() => props.forced || model.value)
</script>

<template>
  <label
    :for="id"
    class="relative flex gap-3 rounded-btn border-[1.5px] p-3.5 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-g-500/25"
    :class="[
      locked ? 'cursor-not-allowed border-line bg-table-head' : checked ? 'border-g-500 bg-g-25' : 'border-line bg-surface',
      !locked && !forced ? 'cursor-pointer hover:border-field' : '',
    ]"
  >
    <span
      class="grid size-9 shrink-0 place-items-center rounded-sm"
      :class="checked && !locked ? 'bg-surface text-g-700' : 'bg-chip text-soft'"
      aria-hidden="true"
    >
      <AdminNavIcon
        :name="module.icon"
        :size="18"
      />
    </span>
    <span class="min-w-0 flex-1 pr-7">
      <span
        class="block text-[15px] font-bold leading-[normal]"
        :class="locked ? 'text-soft' : 'text-ink'"
      >{{ module.label }}</span>
      <span
        v-if="module.description"
        :id="`${id}-description`"
        class="mt-1 block text-table leading-[1.3]"
        :class="locked ? 'text-faint' : 'text-soft'"
      >{{ module.description }}</span>
    </span>

    <span class="absolute right-3.5 top-3.5 grid size-5 place-items-center">
      <input
        :id="id"
        type="checkbox"
        :checked="checked"
        :disabled="locked || forced"
        :aria-describedby="[module.description ? `${id}-description` : '', describedBy].filter(Boolean).join(' ') || undefined"
        class="peer absolute inset-0 size-5 appearance-none rounded-badge border bg-surface transition-colors checked:border-primary checked:bg-primary focus-visible:outline-none disabled:cursor-not-allowed"
        :class="[locked ? 'opacity-0' : 'border-field', forced ? 'cursor-not-allowed' : 'cursor-pointer']"
        @change="model = ($event.target as HTMLInputElement).checked"
      >
      <IconLock
        v-if="locked"
        :size="16"
        class="pointer-events-none relative text-faint"
      />
      <IconCheck
        v-else
        :size="13"
        class="pointer-events-none relative text-white opacity-0 peer-checked:opacity-100"
      />
    </span>
  </label>
</template>
