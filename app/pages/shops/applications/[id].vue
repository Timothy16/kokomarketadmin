<script setup lang="ts">
import type { ShopApplicationDetail } from '#shared/types/admin-api'

const cached = () => useNuxtData<ShopApplicationDetail>(applicationKey(String(useRoute().params.id))).data.value

definePageMeta({
  adminTitle: () => cached()?.shop.name ?? 'Application',
  adminBreadcrumb: { label: 'Applications', to: '/shops?tab=applications' },
  adminSearch: false,
  middleware: [to => preloadOnServer(applicationKey(String(to.params.id)), api => loadApplication(api, String(to.params.id)))],
  adminTitleTag: () => {
    const status = cached()?.status
    return status ? applicationStatus(status) : undefined
  },
})

const route = useRoute()
const id = String(route.params.id)
const {
  application,
  pending,
  error,
  refresh,
  documents,
  required,
  checked,
  isPending,
  canApprove,
  approveHint,
  preview,
  reviewDocument,
  decide,
} = useShopApplication(id)
const { show: toast } = useToast()

useSeoMeta({ title: () => `Review ${application.value?.shop.name ?? 'application'}` })

const notFound = computed(() => (error.value as { statusCode?: number } | undefined)?.statusCode === 404)

// The admin's pick, else the first document that still needs a look (same on server and browser).
const picked = ref('')
const selected = computed(() => documents.value.find(doc => doc.id === picked.value)
  ?? documents.value.find(doc => doc.state === 'pending')
  ?? documents.value[0])
const selectedId = computed({
  get: () => selected.value?.id ?? '',
  set: (value) => {
    picked.value = value
  },
})

// ——— Documents ———
const reviewing = ref(false)
const acceptDocOpen = ref(false)
const acceptDocError = ref('')
watch(acceptDocOpen, () => {
  acceptDocError.value = ''
})
async function looksGood() {
  const doc = selected.value
  if (reviewing.value || !doc?.documentId) return
  // Reloaded after a clash and no longer waiting: nothing to accept.
  if (doc.state !== 'pending') {
    acceptDocOpen.value = false
    return
  }
  reviewing.value = true
  const result = await reviewDocument(doc.documentId, { action: 'accept' })
  reviewing.value = false
  if (!result.ok) {
    acceptDocError.value = result.message
    return
  }
  acceptDocOpen.value = false
  const next = documents.value.find(item => item.state === 'pending')
  if (next) picked.value = next.id
}

const rejectDocOpen = ref(false)
const rejectDocError = ref('')
watch(rejectDocOpen, () => {
  rejectDocError.value = ''
})
async function rejectDocument(reason: string) {
  const doc = selected.value
  if (!doc?.documentId || !application.value) return
  reviewing.value = true
  const result = await reviewDocument(doc.documentId, { action: 'request_replacement', reason })
  reviewing.value = false
  if (!result.ok) {
    rejectDocError.value = result.message
    return
  }
  rejectDocOpen.value = false
  toast(`${doc.name} rejected. ${application.value.shop.name} has been asked for a new one.`)
}

// ——— Decision ———
const approveOpen = ref(false)
const approving = ref(false)
const approveError = ref('')
watch(approveOpen, () => {
  approveError.value = ''
})
async function approve() {
  if (!application.value || !canApprove.value) return
  const name = application.value.shop.name
  approving.value = true
  const result = await decide({ action: 'approve' })
  approving.value = false
  if (!result.ok) {
    approveError.value = result.message
    return
  }
  approveOpen.value = false
  toast(`${name} approved. Their set-up checklist has been sent.`)
  await navigateTo('/shops?tab=applications')
}

const rejectOpen = ref(false)
const rejecting = ref(false)
const rejectError = ref('')
watch(rejectOpen, () => {
  rejectError.value = ''
})
async function reject(reason: string) {
  if (!application.value) return
  const name = application.value.shop.name
  rejecting.value = true
  const result = await decide({ action: 'reject', reason })
  rejecting.value = false
  if (!result.ok) {
    rejectError.value = result.message
    return
  }
  rejectOpen.value = false
  toast(`${name}'s application rejected.`)
}

const decidedLine = computed(() => {
  const app = application.value
  if (!app || app.status === 'pending') return ''
  const when = app.decidedAt ? ` · ${formatDayTime(app.decidedAt)}` : ''
  return `${applicationStatus(app.status).label}${when}`
})
</script>

<template>
  <section
    v-if="notFound"
    class="mx-auto mt-6 w-full max-w-[560px] rounded-panel border border-line bg-surface p-6 text-center sm:mt-12 sm:p-8"
  >
    <h2 class="text-h3 text-ink">
      We couldn't find this application
    </h2>
    <p class="mt-2 text-body text-soft">
      It may have been removed, or the link is wrong.
    </p>
    <BaseButton
      class="mt-6"
      variant="light"
      to="/shops?tab=applications"
      block
    >
      Back to Applications
    </BaseButton>
  </section>

  <div
    v-else-if="error"
    class="flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
    role="alert"
  >
    <p class="text-body text-soft">
      {{ apiErrorMessage(error) }}
    </p>
    <BaseButton
      variant="secondary"
      size="md"
      :loading="pending"
      @click="refresh()"
    >
      Try again
    </BaseButton>
  </div>

  <div
    v-else-if="!application"
    class="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,560fr)_minmax(0,346fr)_minmax(0,540fr)]"
  >
    <div class="rounded-panel border border-line bg-surface p-5 sm:px-[22px] sm:py-6 xl:self-start">
      <BaseSkeleton class="h-5 w-24" />
      <div
        v-for="row in 8"
        :key="row"
        class="flex justify-between border-b border-line py-3.5 last:border-0"
      >
        <BaseSkeleton class="h-4 w-24" />
        <BaseSkeleton class="h-4 w-32" />
      </div>
    </div>
    <div class="flex flex-col gap-2.5">
      <div
        v-for="row in 3"
        :key="row"
        class="flex items-center gap-3 rounded-card border border-line bg-surface p-3"
      >
        <BaseSkeleton class="size-[38px] shrink-0" />
        <div class="flex-1">
          <BaseSkeleton class="h-4 w-3/4" />
          <BaseSkeleton class="mt-2 h-3 w-1/2" />
        </div>
        <BaseSkeleton
          circle
          class="size-6 shrink-0"
        />
      </div>
    </div>
    <BaseSkeleton class="min-h-[480px] rounded-panel xl:min-h-[720px]" />
    <p
      class="sr-only"
      role="status"
    >
      Loading application…
    </p>
  </div>

  <div v-else>
    <BaseTag
      :tone="applicationStatus(application.status).tone"
      size="lg"
      class="mb-4 sm:hidden"
    >
      {{ applicationStatus(application.status).label }}
    </BaseTag>

    <!-- Room for the fixed action bar -->
    <div class="grid grid-cols-1 gap-5 pb-40 sm:pb-24 xl:grid-cols-[minmax(0,560fr)_minmax(0,346fr)_minmax(0,540fr)]">
      <ShopsBusiness
        :application="application"
        class="xl:self-start"
      />
      <ShopsDocList
        v-if="documents.length"
        v-model="selectedId"
        :documents="documents"
      />
      <p
        v-else
        class="rounded-card border border-line bg-surface px-5 py-8 text-center text-[15px] text-soft xl:self-start"
      >
        No documents on this application.
      </p>
      <ShopsDocPreview
        v-if="selected"
        :doc="selected"
        :load="preview"
        :can-review="isPending"
        :pending="reviewing"
        class="min-h-[480px] xl:min-h-[720px]"
        @ok="acceptDocOpen = true"
        @reject="rejectDocOpen = true"
      />
    </div>

    <div class="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 md:px-8 lg:left-sidebar-admin lg:py-[18px]">
      <div
        v-if="isPending"
        class="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <p
          class="flex-1 text-[15px] leading-[normal] text-soft"
          aria-live="polite"
        >
          <template v-if="application.stage === 'policy_missing'">
            {{ approveHint }}
          </template>
          <template v-else-if="required.length">
            <strong class="font-bold text-ink">{{ checked }} of {{ required.length }}</strong> required documents checked
          </template>
          <template v-else>
            No required documents
          </template>
        </p>
        <div class="grid grid-cols-2 gap-2.5 sm:flex">
          <button
            type="button"
            class="h-14 whitespace-nowrap rounded-btn border border-danger-line bg-surface px-3 text-sm font-bold leading-[normal] text-danger transition-colors hover:bg-row-problem focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30 sm:px-5 sm:text-[15px]"
            @click="rejectOpen = true"
          >
            Reject application
          </button>
          <!-- TODO: connect API. No endpoint to ask for documents yet. -->
          <button
            type="button"
            class="relative h-14 cursor-not-allowed whitespace-nowrap rounded-btn border border-line bg-surface px-3 text-sm font-bold leading-[normal] text-faint sm:px-5 sm:text-[15px]"
            disabled
          >
            Ask for documents
            <BaseTag
              tone="warning"
              class="absolute -top-2.5 right-2"
            >
              Coming soon
            </BaseTag>
          </button>
          <BaseButton
            class="col-span-2 px-6 text-[15px]"
            :disabled="!canApprove"
            :aria-describedby="canApprove ? undefined : 'approve-hint'"
            @click="approveOpen = true"
          >
            Approve store
          </BaseButton>
        </div>
      </div>
      <p
        v-else
        class="text-[15px] leading-[1.45] text-soft"
      >
        <strong class="font-bold text-ink">{{ decidedLine }}.</strong>
        {{ application.decisionReason ?? '' }}
      </p>
      <p
        v-if="isPending && !canApprove"
        id="approve-hint"
        class="sr-only"
      >
        {{ approveHint }}
      </p>
    </div>

    <ShopsAcceptDoc
      v-if="selected"
      v-model:open="acceptDocOpen"
      :doc-name="selected.name"
      :shop-name="application.shop.name"
      :pending="reviewing"
      :api-error="acceptDocError"
      @confirm="looksGood"
    />
    <ShopsRejectDoc
      v-if="selected"
      v-model:open="rejectDocOpen"
      :doc-name="selected.name"
      :shop-name="application.shop.name"
      :pending="reviewing"
      :api-error="rejectDocError"
      @confirm="rejectDocument"
    />
    <ShopsRejectApplication
      v-model:open="rejectOpen"
      :shop-name="application.shop.name"
      :pending="rejecting"
      :api-error="rejectError"
      @confirm="reject"
    />
    <ShopsApproveApplication
      v-model:open="approveOpen"
      :shop-name="application.shop.name"
      :pending="approving"
      :api-error="approveError"
      @confirm="approve"
    />
  </div>
</template>
