<script setup lang="ts">
// A support request's chat, with the order and the customer's earlier requests beside it.
definePageMeta({
  adminTitle: () => String(useRoute().params.id),
  adminBreadcrumb: { label: 'Customer support', to: '/customer-support' },
  adminActions: 'support-request',
  adminTitleTag: () => {
    const { requestById, statusOf } = useSupport()
    const request = requestById(String(useRoute().params.id))
    if (!request) return undefined
    const status = statusOf(request)
    const label = request.status === 'resolved' ? status.label : `${status.label} · ${request.waitingMin} min`
    return { label, tone: status.tone === 'neutral' ? 'info' : status.tone }
  },
})

const route = useRoute()
const { requestById, customerById } = useSupport()
const request = computed(() => requestById(String(route.params.id)))
const customer = computed(() => (request.value ? customerById(request.value.customerId) : undefined))
useSeoMeta({ title: () => `${route.params.id} · Customer support` })

const callOpen = ref(false)
</script>

<template>
  <div
    v-if="request?.chat && customer"
    class="pb-24 xl:pb-0"
  >
    <div class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_345px]">
      <SupportChat
        :request="request"
        :customer="customer"
        @call="callOpen = true"
      />

      <aside class="flex min-w-0 flex-col gap-5">
        <section
          v-if="request.order"
          class="rounded-panel border border-line bg-surface p-5 sm:px-[18px]"
          aria-labelledby="order-heading"
        >
          <div class="flex items-center justify-between gap-3">
            <h2
              id="order-heading"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              {{ request.order.id }}
            </h2>
            <BaseTag
              :tone="request.order.status.tone"
              size="lg"
            >
              {{ request.order.status.label }}
            </BaseTag>
          </div>
          <dl class="mt-2 text-[15px] leading-[normal]">
            <div
              v-for="row in request.order.rows"
              :key="row.label"
              class="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0"
            >
              <dt class="text-soft">
                {{ row.label }}
              </dt>
              <dd class="text-right font-semibold text-ink">
                {{ row.value }}
              </dd>
            </div>
          </dl>
          <!-- TODO: connect API. Call Shop is display only; Open order goes to Live orders. -->
          <div class="mt-3 grid grid-cols-2 gap-2.5">
            <BaseButton
              variant="secondary"
              size="md"
              class="whitespace-nowrap"
            >
              <IconCall :size="16" />Call Shop
            </BaseButton>
            <BaseButton
              variant="secondary"
              size="md"
              class="whitespace-nowrap"
              :to="`/live-orders/${request.order.id}`"
            >
              <IconArrowRight :size="16" />Open order
            </BaseButton>
          </div>
        </section>

        <section
          class="rounded-panel border border-line bg-surface p-5 sm:px-[18px]"
          aria-labelledby="earlier-heading"
        >
          <h2
            id="earlier-heading"
            class="text-[17px] font-bold leading-[normal] text-ink"
          >
            Earlier requests
          </h2>
          <ul
            v-if="request.earlier?.length"
            class="mt-2"
          >
            <li
              v-for="item in request.earlier"
              :key="item.meta"
              class="flex items-center justify-between gap-3 border-b border-line py-3.5 last:border-0 last:pb-1"
            >
              <div class="min-w-0 leading-[normal]">
                <p class="truncate text-[15px] font-bold text-ink">
                  {{ item.title }}
                </p>
                <p class="mt-1 text-table text-soft">
                  {{ item.meta }}
                </p>
              </div>
              <BaseTag tone="success">
                <IconCheck :size="11" />Done
              </BaseTag>
            </li>
          </ul>
          <p
            v-else
            class="mt-2 text-[15px] text-soft"
          >
            No earlier requests.
          </p>
        </section>
      </aside>
    </div>

    <div class="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 lg:left-sidebar-admin lg:px-8 xl:hidden">
      <SupportRequestActions bar />
    </div>

    <SupportCallModal
      v-model:open="callOpen"
      :customer="customer"
      :about="request.callAbout ?? ['No order']"
      :request-id="request.id"
    />
  </div>

  <AdminPlaceholder v-else />
</template>
