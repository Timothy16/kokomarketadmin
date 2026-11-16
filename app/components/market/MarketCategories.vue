<script setup lang="ts">
import type { CategoryStatus, MarketCategory } from '~/composables/useMarketSettings'

/**
 * Categories on Koko Market home. Going Live asks first (people who tapped Notify me get a push);
 * Coming soon ↔ Hidden changes straight away. TODO: Add category, Edit and drag-to-reorder are display-only.
 */
const { categories, setCategoryStatus } = useMarketSettings()
const { show: toast } = useToast()

const subLine = (item: MarketCategory) =>
  item.status === 'live' && item.shops !== undefined
    ? `${item.shops} Shops · ${item.ordersThisWeek ?? 0} orders this week`
    : item.note

const confirmOpen = ref(false)
const pendingLive = ref<MarketCategory | null>(null)
const busy = ref(false)

async function choose(item: MarketCategory, status: CategoryStatus) {
  if (status === 'live') {
    pendingLive.value = item
    confirmOpen.value = true
    return
  }
  await setCategoryStatus(item.id, status)
  toast(`${item.name} is now ${CATEGORY_STATUS_LABELS[status]}.`)
}

async function goLive() {
  const item = pendingLive.value
  if (!item) return
  busy.value = true
  try {
    await setCategoryStatus(item.id, 'live')
    confirmOpen.value = false
    toast(item.notifyCount
      ? `${item.name} is live. ${item.notifyCount.toLocaleString('en-KE')} people were notified.`
      : `${item.name} is live.`)
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="flex flex-wrap items-baseline gap-x-2 leading-[normal]">
        <span class="text-[22px] font-extrabold tracking-[-0.03em] text-ink">Categories</span>
        <span class="text-[15px] text-soft">Order here = order on Koko Market home</span>
      </h2>
      <BaseButton
        size="md"
        class="px-5 text-[15px]"
      >
        <IconPlus />
        Add category
      </BaseButton>
    </div>

    <!-- Desktop (xl): table -->
    <div class="mt-4 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Categories, in the order they show on Koko Market home
        </caption>
        <colgroup>
          <col class="w-[52px]">
          <col class="w-[62px]">
          <col class="w-[22%]">
          <col class="w-[11%]">
          <col class="w-[28%]">
          <col class="w-[11%]">
          <col class="w-[13%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase tracking-[0.03em] text-soft">
            <th scope="col">
              <span class="sr-only">Order</span>
            </th>
            <th scope="col">
              <span class="sr-only">Icon</span>
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Category
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Visible
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Status
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Notify me
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Live since
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in categories"
            :key="item.id"
            class="h-[70px] border-b border-line last:border-0"
          >
            <td class="pl-4">
              <button
                type="button"
                class="grid size-8 cursor-grab place-items-center rounded-sm text-faint hover:text-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Move ${item.name}`"
              >
                <IconGrip />
              </button>
            </td>
            <td>
              <MarketCategoryIcon
                :icon="item.icon"
                :live="item.status === 'live'"
              />
            </td>
            <td class="pr-3 leading-[normal]">
              <p
                class="text-base font-bold"
                :class="item.status === 'hidden' ? 'text-faint' : 'text-ink'"
              >
                {{ item.name }}
              </p>
              <p class="mt-1 truncate text-sm text-soft">
                {{ subLine(item) }}
              </p>
            </td>
            <td class="pr-3 text-[15px] text-soft">
              {{ item.status === 'hidden' ? 'Not shown' : 'In the app' }}
            </td>
            <td class="pr-3">
              <MarketStatusSwitch
                :status="item.status"
                :name="item.name"
                @choose="choose(item, $event)"
              />
            </td>
            <td class="pr-3 text-[15px] font-bold text-ink">
              <span
                v-if="item.status === 'soon' && item.notifyCount"
                class="flex items-center gap-1.5"
              >
                <IconBell
                  :size="15"
                  class="text-soft"
                />{{ item.notifyCount.toLocaleString('en-KE') }}<span class="sr-only"> waiting</span>
              </span>
              <span
                v-else
                aria-hidden="true"
              >—</span>
            </td>
            <td class="pr-3 text-[15px] text-soft">
              {{ item.status === 'live' && item.liveSince ? `Since ${item.liveSince}` : '' }}
            </td>
            <td class="pr-6 text-right">
              <button
                type="button"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Edit ${item.name}`"
              >
                Edit
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Phones and tablets: cards -->
    <ul class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="item in categories"
        :key="item.id"
        class="rounded-card border border-line bg-surface p-4"
      >
        <div class="flex items-center gap-3">
          <MarketCategoryIcon
            :icon="item.icon"
            :live="item.status === 'live'"
          />
          <div class="min-w-0 flex-1 leading-[normal]">
            <h3
              class="text-base font-bold"
              :class="item.status === 'hidden' ? 'text-faint' : 'text-ink'"
            >
              {{ item.name }}
            </h3>
            <p class="mt-1 text-sm text-soft">
              {{ subLine(item) }}
            </p>
          </div>
          <button
            type="button"
            class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :aria-label="`Edit ${item.name}`"
          >
            Edit
          </button>
        </div>
        <MarketStatusSwitch
          class="mt-3"
          :status="item.status"
          :name="item.name"
          @choose="choose(item, $event)"
        />
        <p class="mt-3 flex items-center justify-between gap-3 text-sm text-soft">
          <span>{{ item.status === 'hidden' ? 'Not shown' : 'In the app' }}</span>
          <span
            v-if="item.status === 'soon' && item.notifyCount"
            class="flex items-center gap-1.5 font-bold text-ink"
          >
            <IconBell :size="14" />{{ item.notifyCount.toLocaleString('en-KE') }} waiting
          </span>
          <span v-else-if="item.status === 'live' && item.liveSince">Since {{ item.liveSince }}</span>
        </p>
      </li>
    </ul>

    <p class="mt-4 flex items-start gap-2.5 text-[15px] leading-[1.45] text-soft">
      <IconBell
        :size="16"
        class="mt-0.5 shrink-0"
      />
      When a category goes Live, everyone who tapped Notify me gets a push notification. Changing a status needs no approval.
    </p>

    <BaseModal
      v-model:open="confirmOpen"
      :title="`Make ${pendingLive?.name ?? ''} live?`"
      :description="pendingLive?.notifyCount
        ? `${pendingLive.notifyCount.toLocaleString('en-KE')} people who tapped Notify me get a push notification now.`
        : 'It shows on Koko Market home straight away.'"
    >
      <template #footer>
        <BaseButton
          variant="secondary"
          class="flex-1"
          @click="confirmOpen = false"
        >
          Cancel
        </BaseButton>
        <BaseButton
          class="flex-1"
          :loading="busy"
          @click="goLive"
        >
          Go live
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
