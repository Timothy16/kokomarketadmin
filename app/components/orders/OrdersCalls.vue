<script setup lang="ts">
import type { OrderCall } from '~/composables/useLiveOrders'

defineProps<{ calls: readonly OrderCall[] }>()
defineEmits<{ log: [] }>()

const { byUsername } = useAdminLookup()
const outcome = (value: OrderCall['outcome']) => CALL_OUTCOMES.find(option => option.value === value)!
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
          :name="byUsername(call.admin)?.firstName ?? call.admin"
          :src="byUsername(call.admin)?.avatar"
          :tone="byUsername(call.admin)?.tone"
          size="sm"
        />
        <div class="min-w-0">
          <p class="flex flex-wrap items-center gap-x-2 gap-y-1 leading-[normal]">
            <span class="text-base font-bold text-ink">{{ byUsername(call.admin) ? fullName(byUsername(call.admin)!) : call.admin }}</span>
            <span class="text-sm text-faint">{{ call.time }}</span>
            <BaseTag :tone="outcome(call.outcome).tone">
              {{ outcome(call.outcome).tag }}
            </BaseTag>
          </p>
          <p class="mt-1.5 text-[15px] leading-[1.4] text-ink">
            {{ call.text }}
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
