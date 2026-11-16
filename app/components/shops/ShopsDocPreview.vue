<script setup lang="ts">
import type { ShopDocument } from '~/composables/useShops'

/**
 * Preview of the selected document (a drawn stand-in until the real files come from the API)
 * with its check: "Name and PIN match?" → Reject document / Looks good.
 * TODO: zoom and download are display-only.
 */
defineProps<{ doc: ShopDocument, pending: boolean }>()
defineEmits<{ ok: [], reject: [] }>()
</script>

<template>
  <section
    class="flex flex-col overflow-hidden rounded-panel border border-line bg-surface"
    aria-labelledby="preview-heading"
  >
    <div class="flex items-center justify-between gap-3 px-[22px] py-3.5">
      <h2
        id="preview-heading"
        class="text-[15px] font-bold leading-[normal] text-ink"
      >
        {{ doc.name }}
      </h2>
      <div class="flex gap-2">
        <button
          type="button"
          class="grid size-[30px] place-items-center rounded-sm bg-chip text-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :aria-label="`Zoom ${doc.name}`"
        >
          <IconZoomIn />
        </button>
        <button
          type="button"
          class="grid size-[30px] place-items-center rounded-sm bg-chip text-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :aria-label="`Download ${doc.name}`"
        >
          <IconDownload />
        </button>
      </div>
    </div>

    <div class="flex flex-1 items-center justify-center bg-chip px-6 py-8 sm:px-8">
      <div
        v-if="doc.state === 'missing'"
        class="text-center"
      >
        <IconFile
          :size="28"
          class="mx-auto text-faint"
        />
        <p class="mt-2 text-[15px] text-soft">
          Not added. This document is optional.
        </p>
      </div>
      <!-- Mock page: decorative except the highlighted line, which carries the details to check -->
      <div
        v-else
        class="relative aspect-[3/4] w-full max-w-[320px] rounded-sm bg-surface px-7 py-8 shadow-auth"
      >
        <div aria-hidden="true">
          <span class="mx-auto block size-12 rounded-full border-2 border-field" />
          <span class="mx-auto mt-4 block h-2.5 w-3/5 rounded-full bg-field" />
          <span class="mt-7 block h-1.5 w-full rounded-full bg-line" />
          <span class="mt-2.5 block h-1.5 w-4/5 rounded-full bg-line" />
        </div>
        <p
          v-if="doc.highlight"
          class="mt-5 rounded-badge bg-gold-bg px-2 py-1.5 text-[11px] font-bold leading-[1.35] text-gold"
        >
          {{ doc.highlight }}
        </p>
        <div aria-hidden="true">
          <span class="mt-5 block h-1.5 w-full rounded-full bg-line" />
          <span class="mt-2.5 block h-1.5 w-3/5 rounded-full bg-line" />
          <span class="mt-2.5 block h-1.5 w-11/12 rounded-full bg-line" />
          <span class="mt-2.5 block h-1.5 w-2/3 rounded-full bg-line" />
          <span class="absolute bottom-6 right-6 block size-16 rounded-full border-2 border-info/50" />
        </div>
      </div>
    </div>

    <div
      v-if="doc.state !== 'missing'"
      class="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3.5 sm:px-[22px]"
    >
      <p
        v-if="doc.state === 'ok'"
        class="flex flex-1 items-center gap-2 text-[15px] font-semibold leading-[1.3] text-success"
      >
        <IconCheckCircleSolid class="shrink-0" />Looks good
      </p>
      <p
        v-else-if="doc.state === 'rejected'"
        class="flex-1 text-sm leading-[1.4] text-danger"
      >
        <strong class="font-bold">Rejected.</strong> {{ doc.rejectReason }}
      </p>
      <p
        v-else
        class="min-w-[160px] flex-1 text-[15px] font-semibold leading-[1.3] text-ink"
      >
        {{ doc.check }}
      </p>
      <div
        v-if="doc.state === 'pending'"
        class="flex shrink-0 gap-2 max-sm:w-full max-sm:[&>*]:flex-1"
      >
        <button
          type="button"
          class="h-[38px] whitespace-nowrap rounded-sm border border-danger-line bg-surface px-3.5 text-[15px] font-bold leading-[normal] text-danger transition-colors hover:bg-row-problem focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
          @click="$emit('reject')"
        >
          Reject document
        </button>
        <BaseButton
          size="sm"
          class="px-4 text-[15px]"
          :loading="pending"
          @click="$emit('ok')"
        >
          Looks good
        </BaseButton>
      </div>
    </div>
  </section>
</template>
