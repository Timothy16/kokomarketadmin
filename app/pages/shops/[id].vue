<script setup lang="ts">
// Brand account page. Only Kitchenette is designed; other shops show "Coming soon".
definePageMeta({
  adminTitle: () => {
    const id = String(useRoute().params.id)
    if (id === 'kitchenette') return 'Kitchenette'
    return useShops().shops.value.find(shop => shop.id === id)?.name ?? 'Shop'
  },
  adminBreadcrumb: { label: 'Shops', to: '/shops' },
  adminSearch: false,
})

const route = useRoute()
const isKitchenette = computed(() => route.params.id === 'kitchenette')
const { account, linked } = useShopAccount()
useSeoMeta({ title: () => (isKitchenette.value ? account.name : 'Shop') })

const linkOpen = ref(false)
const card = 'rounded-card border border-line bg-surface p-4 md:p-5'
</script>

<template>
  <div v-if="isKitchenette">
    <!-- Header -->
    <section class="flex flex-col gap-4 rounded-panel border border-line bg-surface p-5 sm:flex-row sm:items-center sm:px-[22px] sm:py-6">
      <ShopsLogo
        :logo="account.logo"
        size="xl"
      />
      <div class="min-w-0 flex-1">
        <h2 class="text-h2 leading-[1.15] text-ink">
          {{ account.name }}
        </h2>
        <p class="mt-1.5 text-[15px] leading-[1.4] text-soft">
          {{ account.line }}
        </p>
        <div class="mt-2.5 flex flex-wrap gap-2">
          <BaseTag tone="success">
            <IconCheck :size="11" />Approved
          </BaseTag>
          <BaseTag tone="warning">
            Restaurant
          </BaseTag>
          <BaseTag tone="info">
            Groceries
          </BaseTag>
        </div>
      </div>
      <!-- TODO: calling and WhatsApp are display-only -->
      <div class="flex gap-2.5">
        <button
          type="button"
          class="flex h-[42px] items-center gap-2 rounded-input border border-field bg-surface px-4 text-[15px] font-bold leading-[normal] text-g-700 hover:bg-g-25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
        >
          <IconCall :size="15" />Call owner
        </button>
        <button
          type="button"
          class="flex h-[42px] items-center gap-2 rounded-input border border-field bg-surface px-4 text-[15px] font-bold leading-[normal] text-g-700 hover:bg-g-25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
        >
          <IconWhatsapp :size="15" />WhatsApp
        </button>
      </div>
    </section>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,938fr)_minmax(0,534fr)]">
      <div class="min-w-0">
        <!-- Shops -->
        <section aria-labelledby="account-shops">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="account-shops"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              Shops · {{ account.shops.length }}
            </h2>
            <span class="text-[15px] leading-[normal] text-soft">Customers see each shop separately</span>
          </div>
          <div class="relative mt-3 overflow-x-auto rounded-card border border-line bg-surface">
            <table class="w-full min-w-[640px] text-left">
              <caption class="sr-only">
                Shops in this account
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
              <tbody>
                <tr
                  v-for="shop in account.shops"
                  :key="shop.name"
                  class="border-b border-line last:border-0"
                >
                  <td class="py-3 pl-5 pr-3">
                    <span class="flex items-center gap-3">
                      <ShopsLogo
                        :logo="account.logo"
                        size="sm"
                      />
                      <span class="leading-[1.3]">
                        <span class="block text-[15px] font-bold text-ink">{{ shop.name }}</span>
                        <span class="block text-sm text-soft">{{ shop.place }}</span>
                      </span>
                    </span>
                  </td>
                  <td class="py-3 pr-3">
                    <BaseTag :tone="shop.status.tone">
                      {{ shop.status.label }}
                    </BaseTag>
                  </td>
                  <td class="py-3 pr-3 leading-[1.3]">
                    <span class="block text-[15px] font-bold text-ink">{{ shop.payout }}</span>
                    <span class="block text-sm text-soft">{{ shop.payoutTiming }}</span>
                  </td>
                  <td class="py-3 pr-3 leading-[1.3]">
                    <span class="block text-[15px] font-bold text-ink">{{ shop.commission }}</span>
                    <span class="block text-sm text-soft">delivery · pickup</span>
                  </td>
                  <td class="py-3 pr-3 text-[15px] text-ink">
                    {{ shop.thisMonth }}
                  </td>
                  <td class="py-3 pr-5 text-right">
                    <!-- TODO: the single-shop page isn't designed yet -->
                    <button
                      type="button"
                      class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                      :aria-label="`Open ${shop.name}`"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- This month -->
        <section
          class="mt-6"
          aria-labelledby="account-month"
        >
          <div class="flex items-baseline justify-between gap-2">
            <h2
              id="account-month"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              This month · all shops
            </h2>
            <span class="text-[15px] leading-[normal] text-soft">{{ account.month.range }}</span>
          </div>
          <ul class="mt-3 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
            <li :class="card">
              <p class="text-[15px] leading-[normal] text-soft">
                Orders
              </p>
              <p class="mt-2.5 text-[26px] font-extrabold leading-none tracking-[-0.035em] text-ink">
                {{ account.month.orders }}
              </p>
              <p class="mt-2.5 text-sm leading-[1.35] text-soft">
                {{ account.month.delivery }} delivery · {{ account.month.pickup }} pickup
              </p>
            </li>
            <li :class="card">
              <p class="text-[15px] leading-[normal] text-soft">
                Shop sales
              </p>
              <p class="mt-2.5 text-[26px] font-extrabold leading-none tracking-[-0.035em] text-ink">
                {{ account.month.sales }}
              </p>
              <p class="mt-2.5 text-sm leading-[1.35] text-soft">
                At their prices
              </p>
            </li>
            <li :class="card">
              <p class="text-[15px] leading-[normal] text-soft">
                Koko commission
              </p>
              <p class="mt-2.5 text-[26px] font-extrabold leading-none tracking-[-0.035em] text-ink">
                {{ account.month.commission }}
              </p>
              <p class="mt-2.5 text-sm leading-[1.35] text-soft">
                From this Shop
              </p>
            </li>
            <li :class="card">
              <p class="text-[15px] leading-[normal] text-soft">
                Complaints
              </p>
              <p class="mt-2.5 text-[26px] font-extrabold leading-none tracking-[-0.035em] text-ink">
                {{ account.month.complaints }}
              </p>
              <p class="mt-2.5 text-sm leading-[1.35] text-soft">
                {{ account.month.closed }} closed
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
            <button
              type="button"
              class="flex items-center gap-1.5 -my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
              @click="linkOpen = true"
            >
              <IconLink />Link an account
            </button>
          </div>
          <p class="mt-3 text-[15px] leading-[1.55] text-soft">
            Same brand, different owner. Kept as separate accounts with their own logins and money. Linking is only for our reports. Owners never see each other's data.
          </p>
          <ul class="mt-4 flex flex-col gap-2.5">
            <li class="flex items-center gap-3 rounded-card border border-line px-3.5 py-3">
              <ShopsLogo
                :logo="account.logo"
                size="sm"
              />
              <span class="min-w-0 flex-1 leading-[1.3]">
                <span class="block text-[15px] font-bold text-ink">{{ account.name }} (this account)</span>
                <span class="block text-sm text-soft">{{ account.owner }} · {{ account.shops.length }} shops</span>
              </span>
              <BaseTag tone="success">
                This one
              </BaseTag>
            </li>
            <li
              v-for="item in linked"
              :key="item.id"
              class="flex items-center gap-3 rounded-card border border-line px-3.5 py-3"
            >
              <ShopsLogo
                :logo="item.logo"
                size="sm"
              />
              <span class="min-w-0 flex-1 leading-[1.3]">
                <span class="block text-[15px] font-bold text-ink">{{ item.name }}</span>
                <span class="block text-sm text-soft">Franchise · {{ item.line.split(' · joined')[0] }}</span>
              </span>
              <BaseTag>Linked {{ item.linkedOn }}</BaseTag>
            </li>
          </ul>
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
            <!-- TODO: editing the account isn't designed yet -->
            <button
              type="button"
              class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
              aria-label="Edit account"
            >
              Edit
            </button>
          </div>
          <dl class="mt-2 text-[15px] leading-[normal]">
            <div
              v-for="row in account.details"
              :key="row.label"
              class="flex items-center justify-between gap-3 border-b border-line py-3.5 last:border-0"
            >
              <dt class="text-soft">
                {{ row.label }}
              </dt>
              <dd class="text-right font-bold text-ink">
                {{ row.value }}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>

    <ShopsLinkAccount
      v-model:open="linkOpen"
      :brand="account.name"
    />
  </div>

  <AdminPlaceholder v-else />
</template>
