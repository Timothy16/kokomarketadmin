<script setup lang="ts">
import type { ShopCommission } from '~/composables/useMarketSettings'

/** Default commission and per-shop rates. TODO: search, filter and Edit are display-only. */
const { commissions } = useMarketSettings()

const isCustom = (shop: ShopCommission) =>
  shop.delivery !== DEFAULT_COMMISSION.delivery || shop.pickup !== DEFAULT_COMMISSION.pickup
const pill = (custom: boolean) =>
  `inline-grid h-11 w-[86px] place-items-center rounded-input border text-base font-bold ${custom ? 'border-warning-line bg-warning-bg text-warning' : 'border-line bg-table-head text-ink'}`
</script>

<template>
  <div>
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.6fr)]">
      <div class="rounded-card border border-line bg-surface p-5">
        <p class="flex items-center gap-2 text-[15px] leading-[normal] text-soft">
          <IconBike :size="16" />Default · delivery orders
        </p>
        <p class="mt-3 text-kpi leading-none text-ink">
          {{ DEFAULT_COMMISSION.delivery }}%
        </p>
        <p class="mt-3 text-[15px] text-soft">
          Added to the shop's price
        </p>
      </div>
      <div class="rounded-card border border-line bg-surface p-5">
        <p class="flex items-center gap-2 text-[15px] leading-[normal] text-soft">
          <IconShoppingBag :size="16" />Default · pickup orders
        </p>
        <p class="mt-3 text-kpi leading-none text-ink">
          {{ DEFAULT_COMMISSION.pickup }}%
        </p>
        <p class="mt-3 text-[15px] text-soft">
          Added to the shop's price
        </p>
      </div>
      <p class="flex items-center gap-3 rounded-card bg-g-50 p-5 text-[15px] leading-[1.5] text-ink md:col-span-2 xl:col-span-1">
        <IconInfo
          :size="18"
          class="shrink-0 text-g-700"
        />
        <span>Example: a KSh 1,000 meal costs <strong class="font-bold">KSh 1,100</strong> for delivery and <strong class="font-bold">KSh 1,050</strong> for pickup. The shop always gets KSh 1,000. A new rate changes that shop's customer prices straight away.</span>
      </p>
    </div>

    <div class="mt-5 flex flex-wrap gap-3">
      <button
        type="button"
        class="flex h-10 items-center gap-2 rounded-input border border-line bg-surface px-3.5 text-[15px] font-semibold leading-[normal] text-ink hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
      >
        <IconSearch class="text-soft" />Search shops
      </button>
      <AdminFilterButton label="All rates" />
    </div>

    <div class="mt-4 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Commission by shop
        </caption>
        <colgroup>
          <col class="w-[27%]">
          <col class="w-[17%]">
          <col class="w-[11%]">
          <col class="w-[11%]">
          <col>
          <col class="w-[90px]">
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-5 font-bold"
            >
              Shop
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Rate
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Delivery
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Pickup
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Note
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="shop in commissions"
            :key="shop.id"
            class="h-[62px] border-b border-line last:border-0"
          >
            <td class="py-2 pl-5 pr-3">
              <span class="flex items-center gap-3">
                <ShopsLogo
                  :logo="shop.logo"
                  size="md"
                />
                <span class="min-w-0 leading-[normal]">
                  <span class="block truncate text-[15px] font-bold text-ink">{{ shop.name }}</span>
                  <span class="mt-1 block truncate text-sm text-soft">{{ shop.sub }}</span>
                </span>
              </span>
            </td>
            <td class="text-[15px] text-ink">
              {{ isCustom(shop) ? 'Custom' : 'Default' }}
            </td>
            <td><span :class="pill(isCustom(shop))">{{ shop.delivery }}%</span></td>
            <td><span :class="pill(isCustom(shop))">{{ shop.pickup }}%</span></td>
            <td class="pr-3 text-sm leading-[1.4] text-soft">
              {{ shop.note }}
            </td>
            <td class="pr-6 text-right">
              <button
                type="button"
                class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Edit commission for ${shop.name}`"
              >
                Edit
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="shop in commissions"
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
            <p class="mt-1 truncate text-sm text-soft">
              {{ shop.sub }}
            </p>
          </div>
          <button
            type="button"
            class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :aria-label="`Edit commission for ${shop.name}`"
          >
            Edit
          </button>
        </div>
        <dl class="mt-3 flex items-center gap-3 text-sm">
          <div class="flex items-center gap-2">
            <dt class="text-soft">
              Delivery
            </dt>
            <dd><span :class="pill(isCustom(shop))">{{ shop.delivery }}%</span></dd>
          </div>
          <div class="flex items-center gap-2">
            <dt class="text-soft">
              Pickup
            </dt>
            <dd><span :class="pill(isCustom(shop))">{{ shop.pickup }}%</span></dd>
          </div>
        </dl>
        <p
          v-if="shop.note"
          class="mt-3 text-sm leading-[1.4] text-soft"
        >
          {{ shop.note }}
        </p>
      </li>
    </ul>

    <p class="mt-4 flex items-start gap-2.5 text-[15px] leading-[1.45] text-soft">
      <IconInfo
        :size="16"
        class="mt-0.5 shrink-0"
      />
      Packaging and the delivery fee never carry commission. Every rate change is saved in the Activity log.
    </p>
  </div>
</template>
