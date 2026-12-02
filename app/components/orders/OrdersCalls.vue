<script setup lang="ts">
import type { OrderCallView } from '~/composables/useLiveOrders'

/** "Calls and notes": newest first. `canLog` shows Log a call (orders.manage). */
withDefaults(defineProps<{ calls: readonly OrderCallView[], canLog?: boolean }>(), { canLog: true })
defineEmits<{ log: [] }>()
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="calls-heading"
  >
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
      <h2
        id="calls-heading"
        class="text-[17px] font-bold leading-[normal] text-ink"
      >
        Calls and notes
      </h2>
      <BaseButton
        v-if="canLog"
        variant="secondary"
        size="md"
        class="w-full text-[15px] sm:w-[217px]"
        @click="$emit('log')"
      >
        <IconCall :size="16" />
        Log a call
      </BaseButton>
    </div>
    <ul v-if="calls.length">
      <li
        v-for="call in calls"
        :key="call.id"
        class="flex gap-3 border-b border-line py-4 last:border-0 last:pb-0"
      >
        <AdminAvatar
          :name="call.by"
          size="sm"
        />
        <div class="min-w-0">
          <p class="flex flex-wrap items-center gap-x-2 gap-y-1 leading-[normal]">
            <span class="text-base font-bold text-ink">{{ call.by }}</span>
            <span class="text-sm text-faint">{{ call.at }}</span>
            <BaseTag :tone="call.tag.tone">
              {{ call.tag.label }}
            </BaseTag>
          </p>
          <p class="mt-1.5 break-words text-[15px] leading-[1.4] text-ink">
            {{ call.text }}
          </p>
          <p
            v-if="call.reminder"
            class="mt-1.5 flex items-center gap-1.5 text-sm leading-[normal] text-soft"
          >
            <IconBell
              :size="14"
              class="shrink-0"
            />
            {{ call.reminder }}
          </p>
        </div>
      </li>
    </ul>
    <p
      v-else
      class="pt-4 text-[15px] text-soft"
    >
      No calls yet.
    </p>
  </section>
</template>
