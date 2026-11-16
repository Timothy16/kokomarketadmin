<script setup lang="ts">
// A customer's page. Only Tobi Adebayo is designed; other customers show "Coming soon".
definePageMeta({
  adminTitle: () => {
    const { customerById, profileFor } = useSupport()
    const id = String(useRoute().params.id)
    return profileFor(id) ? customerById(id)!.name : 'Customer'
  },
  adminBreadcrumb: { label: 'Customer support', to: '/customer-support' },
  adminSearch: false,
})

type Tab = 'orders' | 'payments' | 'requests' | 'problems' | 'calls'

const route = useRoute()
const { customerById, profileFor, requests, blocked } = useSupport()
const id = computed(() => String(route.params.id))
const customer = computed(() => customerById(id.value))
const profile = computed(() => profileFor(id.value))
useSeoMeta({ title: () => customer.value?.name ?? 'Customer' })

const tab = ref<Tab>('orders')
const tabs = computed(() => profile.value
  ? [
      { value: 'orders' as const, label: 'Orders', count: profile.value.counts.orders },
      { value: 'payments' as const, label: 'Payments' },
      { value: 'requests' as const, label: 'Requests', count: profile.value.counts.requests },
      { value: 'problems' as const, label: 'Problem cases', count: profile.value.counts.problemCases },
      { value: 'calls' as const, label: 'Calls', count: profile.value.counts.calls },
    ]
  : [])

// "Message in app" opens their latest chat request.
const chat = computed(() => requests.value.find(request => request.customerId === id.value && request.chat && request.status !== 'resolved'))
const callAbout = computed(() => requests.value.find(request => request.customerId === id.value)?.callAbout ?? ['No order'])
const isBlocked = computed(() => blocked.value.includes(id.value))

const callOpen = ref(false)
const blockOpen = ref(false)
</script>

<template>
  <div v-if="customer && profile">
    <!-- Header -->
    <section class="flex flex-col gap-4 rounded-panel border border-line bg-surface p-5 sm:px-[22px] xl:flex-row xl:items-center">
      <div class="flex min-w-0 flex-1 items-start gap-4">
        <AdminAvatar
          :name="customer.name"
          :tone="customer.tone"
          size="xl"
        />
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-[22px] font-extrabold leading-[1.2] tracking-[-0.03em] text-ink sm:text-h2 sm:leading-[1.2]">
              {{ customer.name }}
            </h2>
            <BaseTag tone="brand">
              {{ customer.tag }}
            </BaseTag>
            <BaseTag
              v-if="profile.kyc"
              tone="success"
            >
              <IconCheck :size="11" />KYC verified
            </BaseTag>
          </div>
          <p class="mt-1.5 text-[15px] leading-[1.45] text-soft">
            {{ customer.phone }} · {{ profile.email }} · Kokosend since {{ profile.kokosendSince }} · Koko Market since {{ profile.marketSince }}
          </p>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap xl:flex-nowrap">
        <BaseButton
          size="md"
          class="h-[46px] whitespace-nowrap px-5 text-base"
          @click="callOpen = true"
        >
          <IconCall :size="18" />Call
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="md"
          class="h-[46px] whitespace-nowrap px-5 text-base"
          :to="chat ? `/customer-support/${chat.id}` : undefined"
        >
          <IconMessage :size="18" />Message in app
        </BaseButton>
        <BaseButton
          variant="destructive-light"
          size="md"
          class="col-span-2 h-[46px] whitespace-nowrap px-5 text-base"
          :disabled="isBlocked"
          @click="blockOpen = true"
        >
          <IconBan :size="18" />{{ isBlocked ? 'Block sent for approval' : 'Block from market' }}
        </BaseButton>
      </div>
    </section>

    <BaseTabs
      v-model="tab"
      class="mt-5"
      :options="tabs"
      label="Customer section"
    />

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div class="min-w-0">
        <!-- TODO: connect API. Only the Orders tab is designed. -->
        <AdminPlaceholder v-if="tab !== 'orders'" />
        <template v-else>
          <div class="hidden min-h-full overflow-hidden rounded-card border border-line bg-surface xl:block">
            <table class="w-full table-fixed text-left">
              <caption class="sr-only">
                Orders
              </caption>
              <colgroup>
                <col class="w-[16%]">
                <col class="w-[12%]">
                <col class="w-[26.5%]">
                <col class="w-[17.5%]">
                <col class="w-[16.5%]">
                <col>
              </colgroup>
              <thead class="bg-table-head">
                <tr class="h-[42px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
                  <th
                    scope="col"
                    class="pl-[18px] font-bold"
                  >
                    Order
                  </th>
                  <th
                    scope="col"
                    class="font-bold"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    class="font-bold"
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
                    class="text-right font-bold"
                  >
                    Paid
                  </th>
                  <th scope="col">
                    <span class="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="order in profile.orders"
                  :key="order.id"
                  class="h-[54px] border-b border-line text-[15px] leading-[normal] last:border-0"
                >
                  <th
                    scope="row"
                    class="pl-[18px] font-bold text-ink"
                  >
                    {{ order.id }}
                  </th>
                  <td class="text-soft">
                    {{ order.date }}
                  </td>
                  <td class="truncate pr-3 text-ink">
                    {{ order.shop }}
                  </td>
                  <td>
                    <BaseTag :tone="order.status.tone">
                      {{ order.status.label }}
                    </BaseTag>
                  </td>
                  <td class="whitespace-nowrap text-right font-bold text-ink">
                    {{ formatKsh(order.paid) }}
                  </td>
                  <td class="pr-[18px] text-right">
                    <NuxtLink
                      :to="`/live-orders/${order.id}`"
                      class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                      :aria-label="`View ${order.id}`"
                    >
                      View
                    </NuxtLink>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
            <li
              v-for="order in profile.orders"
              :key="order.id"
              class="rounded-card border border-line bg-surface p-4 leading-[normal]"
            >
              <div class="flex items-center justify-between gap-3">
                <h3 class="text-[15px] font-bold text-ink">
                  {{ order.id }}
                </h3>
                <BaseTag :tone="order.status.tone">
                  {{ order.status.label }}
                </BaseTag>
              </div>
              <p class="mt-1.5 text-table text-soft">
                {{ order.date }} · {{ order.shop }}
              </p>
              <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                <span class="text-[15px] font-bold text-ink">{{ formatKsh(order.paid) }}</span>
                <BaseButton
                  :to="`/live-orders/${order.id}`"
                  variant="light"
                  size="sm"
                  :aria-label="`View ${order.id}`"
                >
                  View
                </BaseButton>
              </div>
            </li>
          </ul>
        </template>
      </div>

      <aside class="flex min-w-0 flex-col gap-5">
        <section
          class="rounded-panel border border-line bg-surface p-5 sm:px-[22px]"
          aria-labelledby="summary-heading"
        >
          <h2
            id="summary-heading"
            class="border-b border-line pb-3.5 text-[17px] font-bold leading-[normal] text-ink"
          >
            Summary
          </h2>
          <dl class="text-[15px] leading-[normal]">
            <div
              v-for="row in profile.summary"
              :key="row.label"
              class="flex items-center justify-between gap-3 border-b border-line py-3.5 last:border-0 last:pb-1"
            >
              <dt class="text-soft">
                {{ row.label }}
              </dt>
              <dd
                class="text-right font-bold"
                :class="row.tone === 'warning' ? 'text-warning' : 'text-ink'"
              >
                {{ row.value }}
              </dd>
            </div>
          </dl>
        </section>

        <section
          class="rounded-panel border border-line bg-surface p-5 sm:px-[22px]"
          aria-labelledby="notes-heading"
        >
          <div class="flex items-center justify-between gap-3">
            <h2
              id="notes-heading"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              Team notes
            </h2>
            <!-- TODO: connect API. Adding notes is display only for now. -->
            <button
              type="button"
              class="-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            >
              Add note
            </button>
          </div>
          <ul class="mt-3 flex flex-col gap-2.5">
            <li
              v-for="note in profile.notes"
              :key="note.text"
              class="rounded-card bg-table-head px-4 py-3"
            >
              <p class="text-[15px] leading-[1.45] text-ink">
                {{ note.text }}
              </p>
              <p class="mt-1.5 text-[13px] text-faint">
                {{ note.by }} · {{ note.date }}
              </p>
            </li>
          </ul>
        </section>
      </aside>
    </div>

    <SupportCallModal
      v-model:open="callOpen"
      :customer="customer"
      :about="callAbout"
    />
    <SupportBlockModal
      v-model:open="blockOpen"
      :customer="customer"
    />
  </div>

  <AdminPlaceholder v-else />
</template>
