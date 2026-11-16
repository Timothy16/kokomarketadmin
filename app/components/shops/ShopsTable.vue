<script setup lang="ts">
import type { ShopRow } from '~/composables/useShops'

defineProps<{ shops: readonly ShopRow[] }>()

/** Kitchenette opens its account; applications open Review; the rest are not designed yet. */
const openLink = (shop: ShopRow) => {
  if (shop.account) return `/shops/${shop.account}`
  if (shop.application) return `/shops/applications/${shop.application}`
  return `/shops/${shop.id}`
}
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
        <tbody>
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
                  <span class="mt-1 block truncate text-table text-soft">{{ shop.area }} · {{ shop.owner }}</span>
                </span>
              </span>
            </td>
            <td class="py-2.5 pr-3 text-[15px] leading-[normal] text-ink">
              {{ shop.type }}
            </td>
            <td class="py-2.5 pr-3">
              <BaseTag :tone="SHOP_STATUS[shop.status].tone">
                {{ SHOP_STATUS[shop.status].label }}
              </BaseTag>
            </td>
            <td class="py-2.5 pr-3">
              <ShopsAlerts :alerts="shop.alerts" />
            </td>
            <td class="py-2.5 pr-3 text-[15px] leading-[normal] text-ink">
              {{ shop.ordersThisMonth ?? '—' }}
            </td>
            <td class="whitespace-nowrap py-2.5 pr-3 text-right text-[15px] font-bold leading-[normal] text-ink">
              {{ shop.paidOut ?? '—' }}
            </td>
            <td class="py-2.5 pr-3 text-[15px] leading-[normal] text-soft">
              {{ shop.joined }}
            </td>
            <td class="py-2.5 pr-[19px] text-right">
              <NuxtLink
                :to="openLink(shop)"
                class="-mr-1 -my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Open ${shop.name}`"
              >
                Open
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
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
              {{ shop.type }} · {{ shop.area }} · {{ shop.owner }}
            </p>
          </div>
          <BaseTag :tone="SHOP_STATUS[shop.status].tone">
            {{ SHOP_STATUS[shop.status].label }}
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm leading-[normal]">
          <dt class="text-soft">
            Alerts
          </dt>
          <dd><ShopsAlerts :alerts="shop.alerts" /></dd>
          <dt class="text-soft">
            Orders this month
          </dt>
          <dd class="text-ink">
            {{ shop.ordersThisMonth ?? '—' }}
          </dd>
          <dt class="text-soft">
            Paid out
          </dt>
          <dd class="font-bold text-ink">
            {{ shop.paidOut ?? '—' }}
          </dd>
          <dt class="text-soft">
            Joined
          </dt>
          <dd class="text-ink">
            {{ shop.joined }}
          </dd>
        </dl>
        <div class="mt-3 border-t border-line pt-3">
          <BaseButton
            :to="openLink(shop)"
            variant="light"
            size="sm"
            :aria-label="`Open ${shop.name}`"
          >
            Open
          </BaseButton>
        </div>
      </li>
    </ul>

    <p
      v-if="!shops.length"
      class="rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
    >
      No shops here.
    </p>
  </div>
</template>
