<script setup lang="ts">
import type { ShopDocument } from '~/composables/useShops'

/**
 * The selected document (the PDF from the API, fetched with the admin's token) with its check:
 * "Name and number match?" â†’ Reject document / Looks good. Zoom opens it in a new tab.
 */
const props = defineProps<{
  doc: ShopDocument
  /** Fetches the file of a document. */
  load: (documentId: string) => Promise<Blob>
  /** The application is still pending, so documents can be reviewed. */
  canReview: boolean
  pending: boolean
}>()
defineEmits<{ ok: [], reject: [] }>()

const url = ref('')
const type = ref('')
const loading = ref(!!props.doc.documentId)
const failed = ref(false)
const missingFile = ref(false)
const FILE_NOT_FOUND = 'The file for this document wasn\'t found.'
const LOAD_FAILED = 'We couldn\'t load this document.'

function clear() {
  if (url.value) URL.revokeObjectURL(url.value)
  url.value = ''
  type.value = ''
}

let request = 0
async function fetchFile() {
  clear()
  failed.value = false
  missingFile.value = false
  const documentId = props.doc.documentId
  if (!documentId) {
    loading.value = false
    return
  }
  const current = ++request
  loading.value = true
  try {
    const blob = await props.load(documentId)
    if (current !== request) return
    url.value = URL.createObjectURL(blob)
    type.value = blob.type
  }
  catch (error) {
    if (current !== request) return
    failed.value = true
    missingFile.value = (error as { statusCode?: number })?.statusCode === 404
  }
  finally {
    if (current === request) loading.value = false
  }
}

// The file needs the browser (blob URL), so it loads after the page shows.
onMounted(fetchFile)
watch(() => props.doc.documentId, fetchFile)
onBeforeUnmount(clear)

const isImage = computed(() => type.value.startsWith('image/'))
const fileName = computed(() => `${props.doc.name}${type.value.includes('pdf') ? '.pdf' : ''}`)
const iconButton = 'grid size-[30px] place-items-center rounded-sm bg-chip text-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 aria-disabled:pointer-events-none aria-disabled:opacity-50'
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
      <div
        v-if="doc.documentId"
        class="flex gap-2"
      >
        <a
          :href="url || undefined"
          target="_blank"
          rel="noopener"
          :class="iconButton"
          :aria-disabled="!url"
          :aria-label="`Open ${doc.name} full size in a new tab`"
        >
          <IconZoomIn />
        </a>
        <a
          :href="url || undefined"
          :download="fileName"
          :class="iconButton"
          :aria-disabled="!url"
          :aria-label="`Download ${doc.name}`"
        >
          <IconDownload />
        </a>
      </div>
    </div>

    <div
      v-if="doc.state !== 'missing'"
      class="flex flex-wrap items-center gap-3 border-y border-line px-4 py-3.5 sm:px-[22px]"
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
        {{ canReview ? doc.check : 'Not checked.' }}
      </p>
      <div
        v-if="doc.state === 'pending' && canReview"
        class="flex shrink-0 gap-2 max-sm:w-full max-sm:[&>*]:flex-1"
      >
        <button
          type="button"
          class="h-[38px] whitespace-nowrap rounded-sm border border-danger-line bg-surface px-3.5 text-[15px] font-bold leading-[normal] text-danger transition-colors hover:bg-row-problem focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30 disabled:opacity-60"
          :disabled="pending"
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

    <div class="flex flex-1 flex-col bg-chip">
      <div
        v-if="!doc.documentId"
        class="m-auto px-6 py-8 text-center"
      >
        <IconFile
          :size="28"
          class="mx-auto text-faint"
        />
        <p class="mt-2 text-[15px] text-soft">
          Not added. {{ doc.required ? 'The Shop still needs to upload it.' : 'This document is optional.' }}
        </p>
      </div>
      <div
        v-else-if="loading"
        class="m-auto w-full max-w-[320px] px-6 py-8"
      >
        <div class="aspect-[3/4] rounded-sm bg-surface p-7">
          <BaseSkeleton
            circle
            class="mx-auto size-12"
          />
          <BaseSkeleton class="mx-auto mt-4 h-2.5 w-3/5" />
          <BaseSkeleton class="mt-7 h-2 w-full" />
          <BaseSkeleton class="mt-2.5 h-2 w-4/5" />
          <BaseSkeleton class="mt-2.5 h-2 w-11/12" />
          <BaseSkeleton class="mt-2.5 h-2 w-2/3" />
        </div>
        <p
          class="sr-only"
          role="status"
        >
          Loading {{ doc.name }}â€¦
        </p>
      </div>
      <div
        v-else-if="failed"
        class="m-auto flex flex-col items-center gap-3 px-6 py-8 text-center"
        role="alert"
      >
        <p class="text-[15px] text-soft">
          {{ missingFile ? FILE_NOT_FOUND : LOAD_FAILED }}
        </p>
        <BaseButton
          v-if="!missingFile"
          variant="secondary"
          size="sm"
          @click="fetchFile"
        >
          Try again
        </BaseButton>
      </div>
      <!-- A fresh blob from the API: a plain img is fine here (CLAUDE.md). -->
      <img
        v-else-if="isImage"
        :src="url"
        :alt="doc.name"
        class="m-auto max-h-[640px] w-auto max-w-full object-contain p-6"
      >
      <template v-else>
        <!-- Phone browsers often can't show a PDF inside the page: open it instead. -->
        <div class="m-auto px-6 py-10 text-center sm:hidden">
          <IconFile
            :size="28"
            class="mx-auto text-soft"
          />
          <a
            :href="url"
            target="_blank"
            rel="noopener"
            class="mt-3 inline-flex h-[42px] items-center rounded-input border-[1.5px] border-field bg-surface px-4 text-[15px] font-bold leading-[normal] text-g-700 hover:bg-g-25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
          >
            Open document
          </a>
        </div>
        <iframe
          :src="url"
          :title="doc.name"
          class="hidden min-h-[440px] w-full flex-1 border-0 sm:block xl:min-h-[600px]"
        />
      </template>
    </div>
  </section>
</template>
