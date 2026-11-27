<script setup lang="ts">
import type { ShopCommissionBody } from '#shared/types/admin-api'
import type { CommissionRow } from '~/composables/useMarketSettings'

/**
 * Default commission and each shop's rate (GET /admin/shops). Shops not approved yet have no rate.
 * Edit (propose or approve permission) sets a custom rate or the defaults.
 * TODO: connect API. Search and the rate filter are "Coming soon".
 */
const { shops, pending, error, refresh, hasNext, hasPrevious, next, previous, canEdit, saveRate } = useShopCommissions()
const { show: toast } = useToast()

const editOpen = ref(false)
const editing = ref<CommissionRow | null>(null)
const saving = ref(false)
const saveError = ref('')

function openEdit(shop: CommissionRow) {
  editing.value = shop
  saveError.value = ''
  editOpen.value = true
}

async function save(body: ShopCommissionBody) {
  const shop = editing.value
  if (!shop) return
  saving.value = true
  const result = await saveRate(shop.id, body)
  saving.value = false
  if (!result.ok) {
    saveError.value = result.message
    return
  }
  editOpen.value = false
  toast(body.type === 'custom'
    ? `${shop.name} now pays ${body.deliveryPercent}% on delivery and ${body.pickupPercent}% on pickup.`
    : `${shop.name} is back on the default rates.`)
}

const SKELETON_ROWS = 6
const isCustom = (shop: CommissionRow) => shop.type === 'custom'
const pill = (custom: boolean) =>
  `inline-grid h-11 w-[86px] place-items-center rounded-input border text-base font-bold ${custom ? 'border-warning-line bg-warning-bg text-warning' : 'border-line bg-table-head text-ink'}`
const rateLabel = (shop: CommissionRow) => shop.type === 'custom' ? 'Custom' : shop.type === 'default' ? 'Default' : 'Not set'
const editLink = '-my-2 rounded-sm px-1 py-2.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:my-0 sm:py-0.5'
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

    <!-- TODO: connect API. The shops API can't search by name or filter by rate yet. -->
    <div class="mt-5 flex flex-wrap gap-3">
      <button
        type="button"
        class="flex h-10 cursor-not-allowed items-center gap-2 rounded-input border border-line bg-surface px-3.5 text-[15px] font-semibold leading-[normal] text-faint"
        disabled
      >
        <IconSearch />Search shops
        <BaseTag tone="warning">
          Coming soon
        </BaseTag>
      </button>
      <AdminFilterButton
        label="All rates"
        soon
      />
    </div>

    <div
      v-if="error"
      class="mt-4 flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-body text-soft">
        {{ apiErrorMessage(error) }}
      </p>
      <BaseButton
        variant="secondary"
        size="md"
        :loading="pending"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </div>

    <p
      v-else-if="!pending && !shops.length"
      class="mt-4 rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
      role="status"
    >
      No shops yet.
    </p>

    <template v-else>
      <div class="mt-4 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
        <table class="w-full table-fixed text-left">
          <caption class="sr-only">
            Commission by shop
          </caption>
          <colgroup>
            <col class="w-[34%]">
            <col class="w-[20%]">
            <col class="w-[16%]">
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
              <th scope="col">
                <span class="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody v-if="pending">
            <tr
              v-for="row in SKELETON_ROWS"
              :key="row"
              class="h-[62px] border-b border-line last:border-0"
            >
              <td class="py-2 pl-5 pr-3">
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
              <td>
                <BaseSkeleton class="h-4 w-16" />
              </td>
              <td>
                <BaseSkeleton class="h-11 w-[86px] rounded-input" />
              </td>
              <td>
                <BaseSkeleton class="h-11 w-[86px] rounded-input" />
              </td>
              <td class="pr-6">
                <BaseSkeleton class="ml-auto h-4 w-8" />
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr
              v-for="shop in shops"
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
              <td
                class="text-[15px]"
                :class="shop.type ? 'text-ink' : 'text-faint'"
              >
                {{ rateLabel(shop) }}
              </td>
              <template v-if="shop.type">
                <td><span :class="pill(isCustom(shop))">{{ shop.delivery }}%</span></td>
                <td><span :class="pill(isCustom(shop))">{{ shop.pickup }}%</span></td>
              </template>
              <template v-else>
                <td class="text-[15px] text-faint">
                  —
                </td>
                <td class="text-[15px] text-faint">
                  —
                </td>
              </template>
              <td class="pr-6 text-right">
                <button
                  v-if="canEdit"
                  type="button"
                  :class="editLink"
                  :aria-label="`Edit commission for ${shop.name}, ${shop.sub}`"
                  @click="openEdit(shop)"
                >
                  Edit
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ul
        v-if="pending"
        class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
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
          </div>
          <BaseSkeleton class="mt-3 h-11 w-52 rounded-input" />
        </li>
      </ul>
      <ul
        v-else
        class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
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
              <p class="mt-1 truncate text-sm text-soft">
                {{ shop.sub }}
              </p>
            </div>
            <button
              v-if="canEdit"
              type="button"
              :class="editLink"
              :aria-label="`Edit commission for ${shop.name}, ${shop.sub}`"
              @click="openEdit(shop)"
            >
              Edit
            </button>
          </div>
          <div
            v-if="shop.type"
            class="mt-3 flex flex-wrap items-center gap-3 text-sm"
          >
            <dl class="flex items-center gap-3">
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
            <span class="text-soft">{{ rateLabel(shop) }}</span>
          </div>
          <p
            v-else
            class="mt-3 text-sm text-faint"
          >
            No rate yet. It's set when the Shop is approved.
          </p>
        </li>
      </ul>
    </template>

    <div
      v-if="!error"
      class="mt-4 flex flex-wrap items-start justify-between gap-x-3 gap-y-2"
    >
      <p class="flex items-start gap-2.5 text-[15px] leading-[1.45] text-soft">
        <IconInfo
          :size="16"
          class="mt-0.5 shrink-0"
        />
        Packaging and the delivery fee never carry commission. Every rate change is saved in the Activity log.
      </p>
      <AdminPageNav
        label="Commission pages"
        :has-previous="hasPrevious"
        :has-next="hasNext"
        :pending="pending"
        @previous="previous"
        @next="next"
      />
    </div>
    <p
      v-if="pending"
      class="sr-only"
      role="status"
    >
      Loading shops…
    </p>

    <MarketCommissionEdit
      v-model:open="editOpen"
      :shop="editing"
      :pending="saving"
      :api-error="saveError"
      @save="save"
    />
  </div>
</template>
