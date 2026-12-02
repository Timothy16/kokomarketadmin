<script setup lang="ts">
/** The bell: "check again" reminders from logged calls that are due (red dot), until their order is opened. */
const { reminders, canRead } = useLiveOrders()
const { now } = useLiveClock()

const label = computed(() => (reminders.value.length
  ? `Reminders, ${reminders.value.length} due`
  : 'Reminders, none due'))
</script>

<template>
  <BasePopover
    align="right"
    :label="label"
    class="[&>button]:rounded-full"
  >
    <template #trigger>
      <span class="relative grid size-10 place-items-center rounded-full border border-line bg-surface text-ink hover:bg-g-25">
        <IconBell />
        <span
          v-if="reminders.length"
          class="absolute right-2.5 top-2 size-2 rounded-full bg-danger-solid ring-2 ring-surface"
          aria-hidden="true"
        />
      </span>
    </template>

    <template #default="{ close }">
      <div class="w-[min(320px,calc(100vw-32px))]">
        <p class="px-3 pb-1.5 pt-2 text-xs font-bold uppercase tracking-[0.03em] text-faint">
          Check again
        </p>
        <ul v-if="reminders.length">
          <li
            v-for="reminder in reminders"
            :key="reminder.callLogId"
          >
            <NuxtLink
              :to="`${LIVE_ORDERS_PATH}/${reminder.orderId}`"
              class="flex items-center gap-3 rounded-sm px-3 py-2.5 leading-[normal] transition-colors hover:bg-g-25 focus-visible:bg-g-25 focus-visible:outline-none"
              @click="close()"
            >
              <IconClock
                :size="16"
                class="shrink-0 text-warning"
              />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-[15px] font-bold text-ink">
                  {{ reminder.code }} · {{ reminder.shopName }}
                </span>
                <span class="mt-0.5 block text-sm text-soft">Due {{ clockTime(reminder.remindAt, now) }}</span>
              </span>
              <IconArrowRight
                :size="14"
                class="shrink-0 text-g-700"
              />
            </NuxtLink>
          </li>
        </ul>
        <p
          v-else
          class="px-3 pb-3 pt-1 text-[15px] leading-[1.4] text-soft"
        >
          {{ canRead ? 'No reminders due. Set one when you log a call on an order.' : 'No reminders.' }}
        </p>
      </div>
    </template>
  </BasePopover>
</template>
