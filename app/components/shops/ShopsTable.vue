<script setup lang="ts">
import type { ShopRow } from '~/composables/useShops'

/**
 * Shops from the API. Type, alerts, orders this month, paid out and joined aren't in the API yet:
 * they show "—" (the page says they're coming soon).
 */
defineProps<{ shops: readonly ShopRow[], loading?: boolean }>()

const SKELETON_ROWS = 8
</script>

<!-- Desktop (xl): table. Smaller screens: one card per shop. -->
<template>
  <div>
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Shops
        </caption>
        <colgroup>
          <col class="w-[30.5%]">
          <col class="w-[10%]">
          <col class="w-[10%]">
          <col class="w-[11.8%]">
          <col class="w-[12%]">
          <col class="w-[7.6%]">
          <col class="w-[8%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Shop
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Type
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
              Alerts
            </th>
            <th
              scope="col"
              class="w-[110px] font-bold"
            >
              Orders this month
            </th>
            <th
              scope="col"
              class="pr-3 text-right font-bold"
            >
              Paid out
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Joined
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody v-if="loading">
          <tr
            v-for="row in SKELETON_ROWS"
            :key="row"
            class="border-b border-line last:border-0"
          >
            <td class="h-[63px] py-2.5 pl-[19px] pr-3">
              <span class="flex items-center gap-3">
                <BaseSkeleton
                  circle
                  class="size-[38px] shrink-0"
                />
                <span class="flex-1">
                  <BaseSkeleton class="h-4 w-2/3" />
                  <BaseSkeleton class="mt-2 h-3 w-1/2" />
                </span>
              </span>
            </td>
            <td class="pr-3">
              <BaseSkeleton class="h-4 w-16" />
            </td>
            <td class="pr-3">
              <BaseSkeleton class="h-[22px] w-20 rounded-badge" />
            </td>
            <td
              v-for="cell in 4"
              :key="cell"
              class="pr-3"
            >
              <BaseSkeleton class="h-4 w-10" />
            </td>
            <td class="pr-[19px]">
              <BaseSkeleton class="ml-auto h-4 w-10" />
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr
            v-for="shop in shops"
            :key="shop.id"
            class="border-b border-line last:border-0"
          >
            <td class="h-[63px] py-2.5 pl-[19px] pr-3">
              <span class="flex items-center gap-3">
                <ShopsLogo
                  :logo="shop.logo"
                  size="md"
                />
                <span class="min-w-0 leading-[normal]">
                  <span class="block truncate text-[15px] font-bold text-ink">{{ shop.name }}</span>
                  <span class="mt-1 block truncate text-table text-soft">{{ shop.location }} · {{ shop.vendor }}</span>
                </span>
              </span>
            </td>
            <td class="py-2.5 pr-3 text-[15px] leading-[normal] text-faint">
              —
            </td>
            <td class="py-2.5 pr-3">
              <BaseTag :tone="shop.status.tone">
                {{ shop.status.label }}
              </BaseTag>
            </td>
            <td class="py-2.5 pr-3 text-[15px] leading-[normal] text-faint">
              —
            </td>
            <td class="py-2.5 pr-3 text-[15px] leading-[normal] text-faint">
              —
            </td>
            <td class="py-2.5 pr-3 text-right text-[15px] leading-[normal] text-faint">
              —
            </td>
            <td class="py-2.5 pr-3 text-[15px] leading-[normal] text-faint">
              —
            </td>
            <td class="py-2.5 pr-[19px] text-right">
              <NuxtLink
                :to="`/shops/${shop.id}`"
                class="-mr-1 -my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Open ${shop.name}, ${shop.location}`"
              >
                Open
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul
      v-if="loading"
      class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
    >
      <li
        v-for="row in SKELETON_ROWS / 2"
        :key="row"
        class="rounded-card border border-line bg-surface p-4"
      >
        <div class="flex items-center gap-3">
          <BaseSkeleton
            circle
            class="size-[38px] shrink-0"
          />
          <div class="flex-1">
            <BaseSkeleton class="h-4 w-2/3" />
            <BaseSkeleton class="mt-2 h-3 w-1/2" />
          </div>
          <BaseSkeleton class="h-[22px] w-20 shrink-0 rounded-badge" />
        </div>
        <div class="mt-3 border-t border-line pt-3">
          <BaseSkeleton class="h-[34px] w-20 rounded-row" />
        </div>
      </li>
    </ul>
    <ul
      v-else
      class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
    >
      <li
        v-for="shop in shops"
        :key="shop.id"
        class="rounded-card border border-line bg-surface p-4"
      >
        <div class="flex items-center gap-3">
          <ShopsLogo
            :logo="shop.logo"
            size="md"
          />
          <div class="min-w-0 flex-1 leading-[normal]">
            <h3 class="truncate text-[15px] font-bold text-ink">
              {{ shop.name }}
            </h3>
            <p class="mt-1 truncate text-table text-soft">
              {{ shop.location }} · {{ shop.vendor }}
            </p>
          </div>
          <BaseTag :tone="shop.status.tone">
            {{ shop.status.label }}
          </BaseTag>
        </div>
        <div class="mt-3 border-t border-line pt-3">
          <BaseButton
            :to="`/shops/${shop.id}`"
            variant="light"
            size="sm"
            :aria-label="`Open ${shop.name}, ${shop.location}`"
          >
            Open
          </BaseButton>
        </div>
      </li>
    </ul>

    <p
      v-if="loading"
      class="sr-only"
      role="status"
    >
      Loading shops…
    </p>
  </div>
</template>
