<script setup lang="ts">
import type { ProblemCase } from '~/composables/useProblemCases'

/** Waiting for Shop: hours the Shop has left to reply, and Remind. */
defineProps<{ cases: readonly ProblemCase[] }>()
const { remind } = useProblemCases()
const { show: toast } = useToast()
const busy = ref<string | null>(null)

async function sendReminder(item: ProblemCase) {
  busy.value = item.id
  try {
    await remind(item.id)
    toast(`Reminder sent to ${item.shop} on WhatsApp and SMS.`)
  }
  finally {
    busy.value = null
  }
}

const link = '-my-2 rounded-sm px-1 py-2.5 sm:my-0 sm:py-0.5 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:opacity-60'
</script>

<template>
  <div>
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Cases waiting for the Shop
        </caption>
        <colgroup>
          <col class="w-[9.6%]">
          <col class="w-[13.5%]">
          <col class="w-[12%]">
          <col class="w-[12.7%]">
          <col class="w-[13.5%]">
          <col class="w-[14.5%]">
          <col class="w-[14%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[58px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[19px] font-bold"
            >
              Case
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Problem
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Order
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Amount
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Shop reply
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Opened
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
            v-for="item in cases"
            :key="item.id"
            class="border-b border-line text-[15px] leading-[normal] last:border-0"
          >
            <th
              scope="row"
              class="h-16 pl-[19px] pr-3 font-bold text-ink"
            >
              {{ item.id }}
            </th>
            <td class="py-2.5 pr-3">
              <CasesProblem :item="item" />
            </td>
            <td class="py-2.5 pr-3">
              <CasesOrder :item="item" />
            </td>
            <td class="whitespace-nowrap pr-3 font-bold text-ink">
              {{ formatKsh(item.amount) }}
            </td>
            <td class="pr-3 font-semibold text-warning">
              {{ item.hoursLeft }} h left
            </td>
            <td class="pr-3 text-soft">
              {{ item.opened }}
            </td>
            <td class="pr-3">
              <BaseTag tone="warning">
                Waiting for Shop
              </BaseTag>
            </td>
            <td class="pr-[19px] text-right">
              <button
                type="button"
                :class="link"
                :disabled="busy === item.id"
                :aria-label="`Remind ${item.shop} about ${item.id}`"
                @click="sendReminder(item)"
              >
                Remind
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="item in cases"
        :key="item.id"
        class="rounded-card border border-line bg-surface p-4 leading-[normal]"
      >
        <div class="flex items-start justify-between gap-3">
          <CasesProblem
            :item="item"
            :prefix="item.id"
          />
          <BaseTag tone="warning">
            Waiting for Shop
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt class="text-soft">
            Order
          </dt>
          <dd class="text-right text-ink">
            {{ item.order }} · {{ item.shop }}
          </dd>
          <dt class="text-soft">
            Amount
          </dt>
          <dd class="text-right font-bold text-ink">
            {{ formatKsh(item.amount) }}
          </dd>
          <dt class="text-soft">
            Shop reply
          </dt>
          <dd class="text-right font-semibold text-warning">
            {{ item.hoursLeft }} h left
          </dd>
        </dl>
        <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span class="text-sm text-soft">Opened {{ item.opened }}</span>
          <BaseButton
            variant="light"
            size="sm"
            :loading="busy === item.id"
            :aria-label="`Remind ${item.shop} about ${item.id}`"
            @click="sendReminder(item)"
          >
            Remind
          </BaseButton>
        </div>
      </li>
    </ul>

    <p
      v-if="!cases.length"
      class="rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
    >
      No cases waiting for a Shop.
    </p>
  </div>
</template>
