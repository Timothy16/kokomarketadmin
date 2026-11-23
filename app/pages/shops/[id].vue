<script setup lang="ts">
import type { AdminShopDetail, AdminVendor } from '#shared/types/admin-api'

/**
 * One shop (GET /admin/shops/:id) and every shop of its vendor (GET /admin/vendors/:vendorId).
 * TODO: connect API. Owner, phone, payout, commission, this month, linked accounts and the account
 * details aren't in the API yet ("Coming soon").
 */
definePageMeta({
  adminTitle: () => useNuxtData<{ shop: AdminShopDetail, vendor: AdminVendor }>(shopKey(String(useRoute().params.id))).data.value?.shop.name ?? 'Shop',
  adminBreadcrumb: { label: 'Shops', to: '/shops' },
  adminSearch: false,
  middleware: [to => preloadOnServer(shopKey(String(to.params.id)), api => loadShopPage(api, String(to.params.id)))],
})

const route = useRoute()
const id = String(route.params.id)
const { data, pending, error, refresh } = useShopPage(id)

const shop = computed(() => data.value?.shop)
const vendorShops = computed(() => data.value?.vendor.shops.items ?? [])
useSeoMeta({ title: () => shop.value?.name ?? 'Shop' })

const notFound = computed(() => (error.value as { statusCode?: number } | undefined)?.statusCode === 404)

const card = 'rounded-card border border-line bg-surface p-4 md:p-5'
const soonButton = 'flex h-[42px] cursor-not-allowed items-center gap-2 rounded-input border border-line bg-surface px-4 text-[15px] font-bold leading-[normal] text-faint'
const MONTH = ['Orders', 'Shop sales', 'Koko commission', 'Complaints']
const ACCOUNT_ROWS = ['Phone and email', 'Documents', 'Packaging fee', 'Joined']
</script>

<template>
  <section
    v-if="notFound"
    class="mx-auto mt-6 w-full max-w-[560px] rounded-panel border border-line bg-surface p-6 text-center sm:mt-12 sm:p-8"
  >
    <h2 class="text-h3 text-ink">
      We couldn't find this shop
    </h2>
    <p class="mt-2 text-body text-soft">
      It may have been removed, or the link is wrong.
    </p>
    <BaseButton
      class="mt-6"
      variant="light"
      to="/shops"
      block
    >
      Back to Shops
    </BaseButton>
  </section>

  <div
    v-else-if="error"
    class="flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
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

  <div v-else>
    <!-- Header -->
    <section class="flex flex-col gap-4 rounded-panel border border-line bg-surface p-5 sm:flex-row sm:items-center sm:px-[22px] sm:py-6">
      <template v-if="shop">
        <ShopsLogo
          :logo="shopLogo(shop)"
          size="xl"
        />
        <div class="min-w-0 flex-1">
          <h2 class="text-h2 leading-[1.15] text-ink">
            {{ shop.name }}
          </h2>
          <p class="mt-1.5 text-[15px] leading-[1.4] text-soft">
            {{ shop.vendor.name }} · {{ shop.location }}
          </p>
          <div class="mt-2.5 flex flex-wrap items-center gap-2">
            <BaseTag :tone="shopStatus(shop.status).tone">
              {{ shopStatus(shop.status).label }}
            </BaseTag>
            <NuxtLink
              v-if="shop.application"
              :to="`/shops/applications/${shop.application.id}`"
              class="-my-2 flex items-center gap-1 rounded-sm px-1 py-2.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:my-0 sm:py-0.5"
            >
              View application ({{ applicationStatus(shop.application.status).label.toLowerCase() }})
              <IconArrowRight :size="15" />
            </NuxtLink>
          </div>
        </div>
      </template>
      <template v-else>
        <BaseSkeleton
          circle
          class="size-[72px] shrink-0"
        />
        <div class="flex-1">
          <BaseSkeleton class="h-7 w-48" />
          <BaseSkeleton class="mt-2.5 h-4 w-64 max-w-full" />
          <BaseSkeleton class="mt-3 h-[22px] w-20 rounded-badge" />
        </div>
      </template>
      <!-- TODO: connect API. No owner phone yet. -->
      <div class="relative flex gap-2.5 pt-2 sm:pt-0">
        <button
          type="button"
          :class="soonButton"
          disabled
        >
          <IconCall :size="15" />Call owner
        </button>
        <button
          type="button"
          :class="soonButton"
          disabled
        >
          <IconWhatsapp :size="15" />WhatsApp
        </button>
        <BaseTag
          tone="warning"
          class="absolute -top-2.5 right-2"
        >
          Coming soon
        </BaseTag>
      </div>
    </section>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,938fr)_minmax(0,534fr)]">
      <div class="min-w-0">
        <!-- The vendor's shops -->
        <section aria-labelledby="vendor-shops">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="vendor-shops"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              Shops<template v-if="data">
                · {{ vendorShops.length }}
              </template>
            </h2>
            <span class="text-[15px] leading-[normal] text-soft">Customers see each shop separately</span>
          </div>
          <div class="relative mt-3 overflow-x-auto rounded-card border border-line bg-surface">
            <table class="w-full min-w-[640px] text-left">
              <caption class="sr-only">
                Shops of {{ shop?.vendor.name ?? 'this business' }}
              </caption>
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
                    Status
                  </th>
                  <th
                    scope="col"
                    class="font-bold"
                  >
                    Payout
                  </th>
                  <th
                    scope="col"
                    class="font-bold"
                  >
                    Commission
                  </th>
                  <th
                    scope="col"
                    class="font-bold"
                  >
                    This month
                  </th>
                  <th scope="col">
                    <span class="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody v-if="!data">
                <tr
                  v-for="row in 2"
                  :key="row"
                  class="border-b border-line last:border-0"
                >
                  <td class="py-3 pl-5 pr-3">
                    <span class="flex items-center gap-3">
                      <BaseSkeleton
                        circle
                        class="size-[34px] shrink-0"
                      />
                      <span class="flex-1">
                        <BaseSkeleton class="h-4 w-32" />
                        <BaseSkeleton class="mt-2 h-3 w-24" />
                      </span>
                    </span>
                  </td>
                  <td class="py-3 pr-3">
                    <BaseSkeleton class="h-[22px] w-20 rounded-badge" />
                  </td>
                  <td
                    v-for="cell in 3"
                    :key="cell"
                    class="py-3 pr-3"
                  >
                    <BaseSkeleton class="h-4 w-12" />
                  </td>
                  <td class="py-3 pr-5">
                    <BaseSkeleton class="ml-auto h-4 w-10" />
                  </td>
                </tr>
              </tbody>
              <tbody v-else>
                <tr
                  v-for="item in vendorShops"
                  :key="item.id"
                  class="border-b border-line last:border-0"
                  :class="{ 'bg-g-25': item.id === id }"
                >
                  <td class="py-3 pl-5 pr-3">
                    <span class="flex items-center gap-3">
                      <ShopsLogo
                        :logo="shopLogo(item)"
                        size="sm"
                      />
                      <span class="leading-[1.3]">
                        <span class="block text-[15px] font-bold text-ink">{{ item.name }}</span>
                        <span class="block text-sm text-soft">{{ item.location }}</span>
                      </span>
                    </span>
                  </td>
                  <td class="py-3 pr-3">
                    <BaseTag :tone="shopStatus(item.status).tone">
                      {{ shopStatus(item.status).label }}
                    </BaseTag>
                  </td>
                  <td class="py-3 pr-3 text-[15px] text-faint">
                    —
                  </td>
                  <td class="py-3 pr-3 text-[15px] text-faint">
                    —
                  </td>
                  <td class="py-3 pr-3 text-[15px] text-faint">
                    —
                  </td>
                  <td class="py-3 pr-5 text-right">
                    <BaseTag
                      v-if="item.id === id"
                      tone="success"
                    >
                      This one
                    </BaseTag>
                    <NuxtLink
                      v-else
                      :to="`/shops/${item.id}`"
                      class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                      :aria-label="`Open ${item.name}, ${item.location}`"
                    >
                      Open
                    </NuxtLink>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="mt-2.5 flex flex-wrap items-center gap-2 text-sm leading-[1.45] text-soft">
            Payout, commission and this month:
            <BaseTag tone="warning">
              Coming soon
            </BaseTag>
          </p>
        </section>

        <!-- This month -->
        <section
          class="mt-6"
          aria-labelledby="shop-month"
        >
          <div class="flex items-center justify-between gap-2">
            <h2
              id="shop-month"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              This month · all shops
            </h2>
            <BaseTag tone="warning">
              Coming soon
            </BaseTag>
          </div>
          <ul class="mt-3 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
            <li
              v-for="label in MONTH"
              :key="label"
              :class="card"
            >
              <p class="text-[15px] leading-[normal] text-soft">
                {{ label }}
              </p>
              <p class="mt-2.5 text-[26px] font-extrabold leading-none tracking-[-0.035em] text-faint">
                —
              </p>
            </li>
          </ul>
        </section>
      </div>

      <div class="flex min-w-0 flex-col gap-5">
        <!-- Linked accounts -->
        <section
          class="rounded-panel border border-line bg-surface p-5 sm:px-[22px] sm:py-6"
          aria-labelledby="linked-heading"
        >
          <div class="flex items-center justify-between gap-3">
            <h2
              id="linked-heading"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              Linked accounts
            </h2>
            <BaseTag tone="warning">
              Coming soon
            </BaseTag>
          </div>
          <p class="mt-3 text-[15px] leading-[1.55] text-soft">
            Same brand, different owner. Kept as separate accounts with their own logins and money. Linking is only for our reports. Owners never see each other's data.
          </p>
        </section>

        <!-- Account -->
        <section
          class="rounded-panel border border-line bg-surface p-5 sm:px-[22px] sm:py-6"
          aria-labelledby="account-heading"
        >
          <div class="flex items-center justify-between gap-3">
            <h2
              id="account-heading"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              Account
            </h2>
            <BaseTag tone="warning">
              Coming soon
            </BaseTag>
          </div>
          <dl class="mt-2 text-[15px] leading-[normal]">
            <div
              v-for="label in ACCOUNT_ROWS"
              :key="label"
              class="flex items-center justify-between gap-3 border-b border-line py-3.5 last:border-0"
            >
              <dt class="text-soft">
                {{ label }}
              </dt>
              <dd class="text-right font-bold text-faint">
                —
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>

    <p
      v-if="pending && !data"
      class="sr-only"
      role="status"
    >
      Loading shop…
    </p>
  </div>
</template>
