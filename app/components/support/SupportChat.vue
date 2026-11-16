<script setup lang="ts">
import type { SupportCustomer, SupportRequest } from '~/composables/useSupport'

/**
 * The conversation: customer bubbles left, team replies right (green), system notes centred.
 * Quick replies fill the reply box; Enter or the send button sends.
 */
const props = defineProps<{ request: SupportRequest, customer: SupportCustomer }>()
defineEmits<{ call: [] }>()

const { reply } = useSupport()
const draft = ref('')
const sending = ref(false)
const list = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)

function toBottom() {
  nextTick(() => list.value?.scrollTo({ top: list.value.scrollHeight }))
}
onMounted(toBottom)

function useQuick(text: string) {
  draft.value = text
  input.value?.focus()
}

async function send() {
  const text = draft.value.trim()
  if (!text || sending.value) return
  sending.value = true
  try {
    await reply(props.request.id, text)
    draft.value = ''
    toBottom()
  }
  finally {
    sending.value = false
  }
}
</script>

<template>
  <section
    class="flex min-h-[560px] min-w-0 flex-col overflow-hidden rounded-panel border border-line bg-surface xl:h-[calc(100dvh-136px)]"
    aria-label="Conversation"
  >
    <header class="flex items-center gap-3 border-b border-line px-4 py-3.5 sm:px-5">
      <AdminAvatar
        :name="customer.name"
        :tone="customer.tone"
        size="sm"
      />
      <div class="min-w-0 flex-1 leading-[normal]">
        <NuxtLink
          :to="`/customer-support/customers/${customer.id}`"
          class="block truncate rounded-sm text-[17px] font-bold text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        >
          {{ customer.name }}
        </NuxtLink>
        <p class="mt-1 truncate text-table text-soft">
          {{ customer.tag }} · {{ request.source }}
        </p>
      </div>
      <button
        type="button"
        class="grid size-[38px] shrink-0 place-items-center rounded-full bg-g-50 text-g-700 transition-colors hover:bg-g-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        :aria-label="`Call ${customer.name} and log the call`"
        @click="$emit('call')"
      >
        <IconCall :size="18" />
      </button>
    </header>

    <ol
      ref="list"
      class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-table-head px-4 py-5 sm:px-5"
      aria-live="polite"
    >
      <li
        v-for="(item, index) in request.chat"
        :key="index"
        class="flex"
        :class="item.kind === 'system' ? 'justify-center' : item.kind === 'admin' ? 'justify-end' : 'justify-start'"
      >
        <p
          v-if="item.kind === 'system'"
          class="max-w-full rounded-full bg-chip px-3.5 py-1.5 text-center text-[13px] leading-[1.4] text-soft"
        >
          {{ item.text }}
        </p>
        <div
          v-else-if="item.kind === 'customer'"
          class="max-w-[88%] rounded-[16px] border border-line bg-surface px-4 py-3 sm:max-w-[68%]"
        >
          <p class="text-[15px] leading-[1.5] text-ink">
            {{ item.text }}
          </p>
          <p class="mt-1.5 text-xs text-soft">
            {{ item.time }}
          </p>
        </div>
        <div
          v-else
          class="max-w-[88%] rounded-[16px] bg-g-700 px-4 py-3 sm:max-w-[68%]"
        >
          <p class="text-[15px] leading-[1.5] text-white">
            {{ item.text }}
          </p>
          <p class="mt-1.5 text-xs text-g-300">
            {{ item.by }} · {{ item.time }}
          </p>
        </div>
      </li>
    </ol>

    <div class="border-t border-line px-4 pb-4 pt-3 sm:px-5">
      <div
        class="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label="Quick replies"
      >
        <button
          v-for="quick in QUICK_REPLIES"
          :key="quick.label"
          type="button"
          class="h-[34px] shrink-0 whitespace-nowrap rounded-full bg-chip px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-g-50 hover:text-g-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          @click="useQuick(quick.text)"
        >
          {{ quick.label }}
        </button>
      </div>
      <form
        class="mt-3 flex items-center gap-2.5"
        @submit.prevent="send"
      >
        <div class="flex h-12 min-w-0 flex-1 items-center rounded-input border border-field bg-surface pl-4 pr-2 transition-[border-color,box-shadow] focus-within:border-g-500 focus-within:shadow-focus">
          <label
            for="reply"
            class="sr-only"
          >Reply to {{ customer.name }}</label>
          <input
            id="reply"
            ref="input"
            v-model="draft"
            type="text"
            autocomplete="off"
            placeholder="Write a reply…"
            class="min-w-0 flex-1 bg-transparent text-[15px] leading-[normal] text-ink outline-none placeholder:text-placeholder"
          >
          <!-- TODO: connect API. Attachments are display only for now. -->
          <button
            type="button"
            class="grid size-9 shrink-0 place-items-center rounded-full text-soft hover:bg-chip hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            aria-label="Attach a file"
          >
            <IconPaperclip :size="18" />
          </button>
        </div>
        <button
          type="submit"
          class="grid size-12 shrink-0 place-items-center rounded-input bg-primary text-white transition-opacity focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25 disabled:opacity-60"
          :disabled="sending || !draft.trim()"
          aria-label="Send reply"
        >
          <IconSend :size="20" />
        </button>
      </form>
    </div>
  </section>
</template>
