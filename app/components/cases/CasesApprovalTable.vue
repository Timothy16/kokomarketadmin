<script setup lang="ts">
import type { ApprovalEntry } from '~/composables/useProblemCases'

/** Waiting for approval: refunds over the limit. Approve pays and closes; Send back asks for a note. */
defineProps<{ entries: readonly ApprovalEntry[] }>()
const { byId, approve } = useProblemCases()
const { show: toast } = useToast()
const busy = ref<string | null>(null)
const sendingBack = ref<ApprovalEntry | null>(null)
const sendBackOpen = ref(false)

// Case rows can be gone from the open list (e.g. sample approvals); fall back to the entry.
const caseFor = (entry: ApprovalEntry) => byId(entry.caseId)

async function approveRefund(entry: ApprovalEntry) {
  busy.value = entry.caseId
  try {
    await approve(entry.caseId)
    toast(`Refund of ${formatKsh(entry.refund)} approved. ${entry.caseId} is closed.`)
  }
  finally {
    busy.value = null
  }
}

function askSendBack(entry: ApprovalEntry) {
  sendingBack.value = entry
  sendBackOpen.value = true
}
</script>

<template>
  <div>
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Refunds waiting for approval
        </caption>
        <colgroup>
          <col class="w-[9.6%]">
          <col class="w-[10%]">
          <col class="w-[9%]">
          <col class="w-[16.3%]">
          <col class="w-[11%]">
          <col class="w-[10%]">
          <col class="w-[14%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[66px] border-b border-line text-xs uppercase leading-[1.3] tracking-[0.03em] text-soft">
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
              Refund
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Decided by
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Sent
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
            v-for="entry in entries"
            :key="entry.caseId"
            class="border-b border-line bg-row-highlight text-[15px] leading-[normal] last:border-0"
          >
            <th
              scope="row"
              class="h-[70px] pl-[19px] pr-3 font-bold text-ink"
            >
              {{ entry.caseId }}
            </th>
            <td class="py-3 pr-3">
              <CasesProblem
                v-if="caseFor(entry)"
                :item="caseFor(entry)!"
              />
            </td>
            <td class="py-3 pr-3">
              <CasesOrder
                v-if="caseFor(entry)"
                :item="caseFor(entry)!"
              />
            </td>
            <td class="py-3 pr-3">
              <span class="block font-bold text-ink">{{ formatKsh(entry.refund) }}</span>
              <span class="mt-1 block text-table text-soft">{{ entry.refundNote }}</span>
            </td>
            <td class="pr-3 font-semibold text-ink">
              {{ entry.decidedBy }}
            </td>
            <td class="pr-3 text-soft">
              {{ entry.sent }}
            </td>
            <td class="pr-3">
              <BaseTag tone="warning">
                Needs approval
              </BaseTag>
            </td>
            <td class="pr-[19px]">
              <div class="flex justify-end gap-2">
                <BaseButton
                  size="md"
                  :loading="busy === entry.caseId"
                  @click="approveRefund(entry)"
                >
                  Approve
                </BaseButton>
                <BaseButton
                  variant="secondary"
                  size="md"
                  class="whitespace-nowrap"
                  @click="askSendBack(entry)"
                >
                  Send back
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="entry in entries"
        :key="entry.caseId"
        class="rounded-card border border-line bg-row-highlight p-4 leading-[normal]"
      >
        <div class="flex items-start justify-between gap-3">
          <CasesProblem
            v-if="caseFor(entry)"
            :item="caseFor(entry)!"
            :prefix="entry.caseId"
          />
          <BaseTag tone="warning">
            Needs approval
          </BaseTag>
        </div>
        <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <template v-if="caseFor(entry)">
            <dt class="text-soft">
              Order
            </dt>
            <dd class="text-right text-ink">
              {{ caseFor(entry)!.order }} · {{ caseFor(entry)!.shop }}
            </dd>
          </template>
          <dt class="text-soft">
            Refund
          </dt>
          <dd class="text-right">
            <span class="font-bold text-ink">{{ formatKsh(entry.refund) }}</span>
            <span class="block text-table text-soft">{{ entry.refundNote }}</span>
          </dd>
          <dt class="text-soft">
            Decided by
          </dt>
          <dd class="text-right text-ink">
            {{ entry.decidedBy }} · {{ entry.sent }}
          </dd>
        </dl>
        <div class="mt-3 grid grid-cols-2 gap-2.5 border-t border-line pt-3">
          <BaseButton
            size="md"
            :loading="busy === entry.caseId"
            @click="approveRefund(entry)"
          >
            Approve
          </BaseButton>
          <BaseButton
            variant="secondary"
            size="md"
            @click="askSendBack(entry)"
          >
            Send back
          </BaseButton>
        </div>
      </li>
    </ul>

    <p
      v-if="!entries.length"
      class="rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
    >
      Nothing waiting for approval.
    </p>

    <CasesSendBack
      v-if="sendingBack"
      v-model:open="sendBackOpen"
      :case-id="sendingBack.caseId"
    />
  </div>
</template>
