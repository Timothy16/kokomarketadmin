<script setup lang="ts">
import type { CallContact, CallOutcome, LiveOrderCallLogBody } from '#shared/types/admin-api'

// The order as the riders team sees it: timeline, calls, people, delivery facts and what they can do.
// Payment details stay hidden; cancelling and refunding belong to the Live orders team.
definePageMeta({
  adminTitle: () => String(useRoute().params.id ?? ''),
  adminBreadcrumb: { label: 'Live orders', to: '/live-orders' },
  adminSearch: false,
  adminTitleTag: () => useRiders().rideFor(String(useRoute().params.id))?.status,
})

const route = useRoute()
const { byId, detailsFor, peopleFor, callsFor, logCall } = useSampleOrders()
const { rideFor, deliveries } = useRiders()
const { show: toast } = useToast()

const id = computed(() => String(route.params.id))
const ride = computed(() => rideFor(id.value))
const order = computed(() => (ride.value?.orderPage ? byId(id.value) : undefined))
const details = computed(() => (order.value ? detailsFor(order.value) : null))
const calls = computed(() => callsFor(id.value))
const delivery = computed(() => deliveries.value.find(item => item.order === id.value))
const atShop = computed(() => delivery.value?.atShop?.text.split(' · ') ?? ['—', 'Not there yet'])
useSeoMeta({ title: () => `Order ${id.value}` })

const logOpen = ref(false)
const contacts = computed(() => (details.value ? peopleFor(details.value).map(person => ({ value: person.role.toLowerCase() as CallContact, label: `${person.role} · ${person.name.split(' ')[0]}` })) : []))
const { user } = useAdminSession()
const OUTCOME_WORDS: Record<CallOutcome, string> = { reached: 'Answered.', no_answer: 'No answer.', busy: 'Line busy.', voicemail: 'Went to voicemail.' }
/** Sample calls (Riders has no API yet): saved on this page only. */
async function saveCall(body: LiveOrderCallLogBody) {
  await logCall(id.value, {
    admin: user.value ? `${user.value.firstName} ${user.value.lastName}` : 'You',
    time: new Date().toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' }),
    outcome: body.outcome,
    text: `Called the ${body.contact}. ${body.note ?? OUTCOME_WORDS[body.outcome]}`,
  })
  return { ok: true as const }
}
const assignFor = ref<string | null>(null)
const handedOver = ref(false)
function handOver() {
  handedOver.value = true
  toast(`${id.value} handed over to Live orders. They'll call you if they need you.`)
}

const action = 'flex h-[46px] items-center justify-center gap-2 rounded-input border-[1.5px] border-field bg-surface px-3 text-[15px] font-bold leading-[normal] text-g-700 transition-colors hover:bg-g-25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30'
</script>

<template>
  <div v-if="order && details && ride">
    <BaseTag
      :tone="ride.status.tone"
      size="lg"
      class="mb-4 sm:hidden"
    >
      {{ ride.status.label }}
    </BaseTag>

    <div class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,610fr)_minmax(0,487fr)]">
      <div class="flex min-w-0 flex-col gap-5">
        <OrdersTimeline :steps="details.timeline" />
        <OrdersCalls
          :calls="calls"
          @log="logOpen = true"
        />
      </div>
      <div class="flex min-w-0 flex-col gap-5">
        <OrdersPeople :people="peopleFor(details)" />

        <section
          class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
          aria-labelledby="delivery-heading"
        >
          <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2
              id="delivery-heading"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              Delivery
            </h2>
            <span class="text-[15px] text-soft">Payment details are hidden for your role</span>
          </div>
          <dl class="mt-4 grid grid-cols-2 gap-3">
            <div class="rounded-card bg-table-head px-4 py-3 leading-[normal]">
              <dt class="text-sm text-soft">
                Food ready
              </dt>
              <dd class="mt-1.5 text-xl font-extrabold tracking-[-0.02em] text-ink">
                {{ delivery?.readyAt }}
              </dd>
              <dd class="mt-1.5 text-sm text-soft">
                Shop's ready time
              </dd>
            </div>
            <div class="rounded-card bg-table-head px-4 py-3 leading-[normal]">
              <dt class="text-sm text-soft">
                Rider at shop
              </dt>
              <dd class="mt-1.5 text-xl font-extrabold tracking-[-0.02em] text-ink">
                {{ atShop[0] }}{{ atShop[0] === '—' ? '' : ' PM' }}
              </dd>
              <dd class="mt-1.5 text-sm text-soft">
                {{ atShop[1] === 'on time' ? 'On time' : atShop[1] }}
              </dd>
            </div>
            <div class="rounded-card bg-table-head px-4 py-3 leading-[normal]">
              <dt class="text-sm text-soft">
                Distance
              </dt>
              <dd class="mt-1.5 text-xl font-extrabold tracking-[-0.02em] text-ink">
                {{ ride.distance }}
              </dd>
              <dd class="mt-1.5 text-sm text-soft">
                Shop to customer
              </dd>
            </div>
            <div class="rounded-card bg-g-50 px-4 py-3 leading-[normal]">
              <dt class="text-sm text-soft">
                Delivery fee
              </dt>
              <dd class="mt-1.5 text-xl font-extrabold tracking-[-0.02em] text-g-700">
                {{ formatKsh(150) }}
              </dd>
              <dd class="mt-1.5 text-sm text-soft">
                Paid by customer
              </dd>
            </div>
          </dl>
        </section>

        <section
          class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
          aria-labelledby="can-do-heading"
        >
          <div class="flex items-baseline justify-between gap-3">
            <h2
              id="can-do-heading"
              class="text-[17px] font-bold leading-[normal] text-ink"
            >
              What you can do
            </h2>
            <span class="text-[15px] text-soft">Logged with your name</span>
          </div>
          <div class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              :class="action"
              @click="assignFor = id"
            >
              <IconBike :size="17" />
              Change rider
            </button>
            <!-- TODO: Report a ride problem and Message customer are not designed yet; display only. -->
            <button
              type="button"
              :class="action"
            >
              <IconFlag :size="17" />
              Report a ride problem
            </button>
            <button
              type="button"
              :class="action"
            >
              <IconSend :size="17" />
              Message customer
            </button>
            <NuxtLink
              :to="`/riders/rides/${id}`"
              :class="action"
            >
              <IconArrowRight :size="17" />
              Open ride
            </NuxtLink>
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-3 rounded-card border border-dashed border-field bg-table-head px-4 py-3">
            <IconLock
              :size="18"
              class="shrink-0 text-soft"
            />
            <div class="min-w-0 flex-1 leading-[normal]">
              <p class="text-base font-bold text-soft">
                Cancel and refund
              </p>
              <p class="mt-1 text-sm text-soft">
                Live orders team only
              </p>
            </div>
            <BaseButton
              size="md"
              class="w-full sm:w-auto"
              :disabled="handedOver"
              @click="handOver"
            >
              {{ handedOver ? 'Handed over' : 'Hand over to Live orders' }}
            </BaseButton>
          </div>
        </section>
      </div>
    </div>

    <OrdersLogCall
      v-model:open="logOpen"
      :code="order.id"
      :contacts="contacts"
      :save="saveCall"
    />
    <RidersAssignModal
      :order="assignFor"
      @close="assignFor = null"
    />
  </div>
  <AdminPlaceholder v-else />
</template>
