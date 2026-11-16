<script setup lang="ts">
definePageMeta({
  adminTitle: () => {
    const { applicationById } = useShops()
    return applicationById(String(useRoute().params.id))?.name ?? 'Application'
  },
  adminBreadcrumb: { label: 'Applications', to: '/shops?tab=applications' },
  adminSearch: false,
  adminTitleTag: () => {
    const { applicationById } = useShops()
    const application = applicationById(String(useRoute().params.id))
    return application ? APPLICATION_STATUS[applicationStatus(application)] : undefined
  },
})

const route = useRoute()
const { applicationById, markDocument, approveApplication } = useShops()
const { show: toast } = useToast()

const application = computed(() => applicationById(String(route.params.id)))
useSeoMeta({ title: () => `Review ${application.value?.name ?? 'application'}` })

const documents = computed(() => application.value?.documents ?? [])
const required = computed(() => documents.value.filter(doc => doc.required))
const checked = computed(() => required.value.filter(doc => doc.state === 'ok' || doc.state === 'rejected').length)
const canApprove = computed(() => required.value.every(doc => doc.state === 'ok'))

// Start on the first document that still needs a look (the design opens on KRA PIN).
const selectedId = ref(documents.value.find(doc => doc.state === 'pending')?.id ?? documents.value[0]?.id ?? '')
const selected = computed(() => documents.value.find(doc => doc.id === selectedId.value))

const pending = ref(false)
async function looksGood() {
  if (!application.value || !selected.value) return
  pending.value = true
  try {
    await markDocument(application.value.id, selected.value.id, 'ok')
    const next = documents.value.find(doc => doc.state === 'pending')
    if (next) selectedId.value = next.id
  }
  finally {
    pending.value = false
  }
}

const rejectOpen = ref(false)
async function rejectDocument(message: string) {
  if (!application.value || !selected.value) return
  await markDocument(application.value.id, selected.value.id, 'rejected', message)
  rejectOpen.value = false
  toast(`${selected.value.name} rejected. ${application.value.name} has been told.`)
}

const approving = ref(false)
async function approve() {
  if (!application.value || !canApprove.value) return
  approving.value = true
  try {
    const name = application.value.name
    await approveApplication(application.value.id)
    toast(`${name} approved. Their set-up checklist has been sent.`)
    await navigateTo('/shops?tab=applications')
  }
  finally {
    approving.value = false
  }
}
</script>

<template>
  <div v-if="application && selected">
    <BaseTag
      :tone="APPLICATION_STATUS[applicationStatus(application)].tone"
      size="lg"
      class="mb-4 sm:hidden"
    >
      {{ APPLICATION_STATUS[applicationStatus(application)].label }}
    </BaseTag>

    <!-- Room for the fixed action bar -->
    <div class="grid grid-cols-1 gap-5 pb-40 sm:pb-24 xl:grid-cols-[minmax(0,560fr)_minmax(0,346fr)_minmax(0,540fr)]">
      <ShopsBusiness
        :application="application"
        class="xl:self-start"
      />
      <ShopsDocList
        v-model="selectedId"
        :documents="documents"
      />
      <ShopsDocPreview
        :doc="selected"
        :pending="pending"
        class="min-h-[480px] xl:min-h-[720px]"
        @ok="looksGood"
        @reject="rejectOpen = true"
      />
    </div>

    <div class="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 md:px-8 lg:left-sidebar-admin lg:py-[18px]">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <p
          class="flex-1 text-[15px] leading-[normal] text-soft"
          aria-live="polite"
        >
          <strong class="font-bold text-ink">{{ checked }} of {{ required.length }}</strong> required documents checked
        </p>
        <!-- TODO: Reject application and Ask for documents are display-only until designed. -->
        <div class="grid grid-cols-2 gap-2.5 sm:flex">
          <button
            type="button"
            class="h-14 whitespace-nowrap rounded-btn border border-danger-line bg-surface px-3 text-sm sm:px-5 sm:text-[15px] font-bold leading-[normal] text-danger transition-colors hover:bg-row-problem focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
          >
            Reject application
          </button>
          <button
            type="button"
            class="h-14 whitespace-nowrap rounded-btn border border-field bg-surface px-3 text-sm sm:px-5 sm:text-[15px] font-bold leading-[normal] text-g-700 transition-colors hover:bg-g-25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30"
          >
            Ask for documents
          </button>
          <BaseButton
            class="col-span-2 px-6 text-[15px]"
            :disabled="!canApprove"
            :loading="approving"
            :aria-describedby="canApprove ? undefined : 'approve-hint'"
            @click="approve"
          >
            Approve store
          </BaseButton>
        </div>
      </div>
      <p
        v-if="!canApprove"
        id="approve-hint"
        class="sr-only"
      >
        Mark all {{ required.length }} required documents as Looks good to approve.
      </p>
    </div>

    <ShopsRejectDoc
      v-model:open="rejectOpen"
      :doc-name="selected.name"
      :shop-name="application.name"
      @confirm="rejectDocument"
    />
  </div>

  <section
    v-else
    class="mx-auto mt-6 w-full max-w-[560px] rounded-panel border border-line bg-surface p-6 text-center sm:mt-12 sm:p-8"
  >
    <h2 class="text-h3 text-ink">
      This application isn't here any more
    </h2>
    <p class="mt-2 text-body text-soft">
      It was approved or doesn't exist.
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
</template>
