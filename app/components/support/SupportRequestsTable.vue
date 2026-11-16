<script setup lang="ts">
import type { SupportRequest } from '~/composables/useSupport'

/**
 * Requests: chats open their conversation; calls open Log a call (emitted). New requests waiting
 * 30 min or more get the amber row tint. Desktop table; cards below xl.
 */
defineProps<{ requests: readonly SupportRequest[] }>()
const emit = defineEmits<{ call: [request: SupportRequest] }>()

const { customerById, statusOf } = useSupport()
const customer = (request: SupportRequest) => customerById(request.customerId)!
const late = (request: SupportRequest) => request.status === 'new' && request.waitingMin >= 30
const link = '-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
</script>

<template>
  <div>
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Support requests
        </caption>
        <colgroup>
          <col class="w-[11%]">
          <col class="w-[17.3%]">
          <col class="w-[24.4%]">
          <col class="w-[12.8%]">
          <col class="w-[12.6%]">
          <col class="w-[13.4%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Request
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Customer
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Message
            </th>
            <th
              scope="col"
              class="pl-4 font-bold"
            >
              Came by
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Waiting
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Status
            </th>
            <th scope="col">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="request in requests"
            :key="request.id"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
            :class="late(request) ? 'bg-row-highlight' : ''"
          >
            <th
              scope="row"
              class="h-16 pl-[19px] pr-3 font-bold text-ink"
            >
              {{ request.id }}
            </th>
            <td class="py-2.5 pr-3">
              <span class="flex min-w-0 items-center gap-3">
                <AdminAvatar
                  :name="customer(request).name"
                  :tone="customer(request).tone"
                  size="sm"
                />
                <span class="min-w-0">
                  <NuxtLink
                    :to="`/customer-support/customers/${request.customerId}`"
                    class="block truncate rounded-sm font-bold text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                  >{{ customer(request).short }}</NuxtLink>
                  <span class="mt-1 block truncate text-table text-soft">{{ customer(request).tag }} · {{ customer(request).area }}</span>
                </span>
              </span>
            </td>
            <td class="py-2.5">
              <span class="block truncate text-ink">"{{ request.message }}"</span>
              <span class="mt-1 block truncate text-table text-soft">{{ request.orderNote }}</span>
            </td>
            <td class="pl-4 pr-3">
              <span class="flex items-center gap-2 font-semibold text-soft">
                <IconMessage
                  v-if="request.channel === 'chat'"
                  :size="16"
                />
                <IconCall
                  v-else
                  :size="16"
                />
                {{ request.channel === 'chat' ? 'App chat' : 'Call' }}
              </span>
            </td>
            <td
              class="pr-3 font-bold"
              :class="waitingTone(request.waitingMin)"
            >
              {{ request.waitingMin }} min
            </td>
            <td class="pr-3">
              <BaseTag :tone="statusOf(request).tone">
                {{ statusOf(request).label }}
              </BaseTag>
            </td>
            <td class="pr-[19px] text-right">
              <NuxtLink
                v-if="request.channel === 'chat'"
                :to="`/customer-support/${request.id}`"
                :class="link"
                :aria-label="`Open ${request.id}`"
              >
                Open
              </NuxtLink>
              <button
                v-else
                type="button"
                :class="link"
                :aria-label="`Open ${request.id}, log the call`"
                @click="emit('call', request)"
              >
                Open
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="request in requests"
        :key="request.id"
        class="flex flex-col rounded-card border border-line p-4 leading-[normal]"
        :class="late(request) ? 'bg-row-highlight' : 'bg-surface'"
      >
        <div class="flex items-center gap-3">
          <AdminAvatar
            :name="customer(request).name"
            :tone="customer(request).tone"
            size="sm"
          />
          <div class="min-w-0 flex-1">
            <NuxtLink
              :to="`/customer-support/customers/${request.customerId}`"
              class="block truncate rounded-sm text-[15px] font-bold text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            >{{ customer(request).short }}</NuxtLink>
            <p class="mt-1 truncate text-table text-soft">
              {{ request.id }} · {{ customer(request).tag }} · {{ customer(request).area }}
            </p>
          </div>
          <BaseTag :tone="statusOf(request).tone">
            {{ statusOf(request).label }}
          </BaseTag>
        </div>
        <p class="mt-3 text-[15px] leading-[1.4] text-ink">
          "{{ request.message }}"
        </p>
        <p class="mt-1 text-table text-soft">
          {{ request.orderNote }}
        </p>
        <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3 text-sm">
          <span class="flex items-center gap-2 font-semibold text-soft">
            <IconMessage
              v-if="request.channel === 'chat'"
              :size="16"
            />
            <IconCall
              v-else
              :size="16"
            />
            {{ request.channel === 'chat' ? 'App chat' : 'Call' }}
            <span
              class="font-bold"
              :class="waitingTone(request.waitingMin)"
            >· {{ request.waitingMin }} min</span>
          </span>
          <BaseButton
            v-if="request.channel === 'chat'"
            :to="`/customer-support/${request.id}`"
            variant="light"
            size="sm"
            :aria-label="`Open ${request.id}`"
          >
            Open
          </BaseButton>
          <BaseButton
            v-else
            variant="light"
            size="sm"
            :aria-label="`Open ${request.id}, log the call`"
            @click="emit('call', request)"
          >
            Open
          </BaseButton>
        </div>
      </li>
    </ul>

    <p
      v-if="!requests.length"
      class="rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
    >
      No requests here.
    </p>
  </div>
</template>
