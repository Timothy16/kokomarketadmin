<script setup lang="ts">
import type { ShopDocument } from '~/composables/useShops'

/** Documents to check. The selected one shows in the preview; a tick = Looks good, red = rejected. */
defineProps<{ documents: readonly ShopDocument[] }>()
const selected = defineModel<string>({ required: true })

const STATE_TEXT = { ok: 'checked', rejected: 'rejected', pending: 'not checked yet', missing: 'not added' } as const
</script>

<template>
  <ul
    class="flex flex-col gap-2.5"
    aria-label="Documents"
  >
    <li
      v-for="doc in documents"
      :key="doc.id"
    >
      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-card border bg-surface p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/25"
        :class="selected === doc.id ? 'border-[1.5px] border-g-500 bg-g-25' : 'border-line hover:border-field'"
        :aria-pressed="selected === doc.id"
        @click="selected = doc.id"
      >
        <span
          class="grid size-[38px] shrink-0 place-items-center rounded-sm bg-chip text-soft"
          aria-hidden="true"
        >
          <IconFile :size="18" />
        </span>
        <span class="min-w-0 flex-1 leading-[normal]">
          <span class="block text-[15px] font-bold text-ink">{{ doc.name }}</span>
          <span class="mt-1 block truncate text-table text-soft">{{ doc.meta }}</span>
        </span>
        <span class="sr-only">, {{ STATE_TEXT[doc.state] }}</span>
        <span
          class="grid size-6 shrink-0 place-items-center rounded-full"
          :class="{
            'bg-g-500 text-white': doc.state === 'ok',
            'bg-danger-solid text-white': doc.state === 'rejected',
            'border-2 border-field': doc.state === 'pending' || doc.state === 'missing',
          }"
          aria-hidden="true"
        >
          <IconCheck
            v-if="doc.state === 'ok'"
            :size="12"
          />
          <IconX
            v-else-if="doc.state === 'rejected'"
            :size="12"
          />
        </span>
      </button>
    </li>
  </ul>
</template>
