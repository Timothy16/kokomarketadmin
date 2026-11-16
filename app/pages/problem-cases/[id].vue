<script setup lang="ts">
// A problem case: the customer's side, the Shop's side and the decision.
// KC-1038 and KC-1051 are designed; other cases show "Coming soon".
definePageMeta({
  adminTitle: () => {
    const problem = useProblemCases().byId(String(useRoute().params.id))
    return problem ? `${problem.id} · ${problem.problem}` : String(useRoute().params.id)
  },
  adminBreadcrumb: { label: 'Problem cases', to: '/problem-cases' },
  adminSearch: false,
  adminTitleTag: () => {
    const problem = useProblemCases().byId(String(useRoute().params.id))
    if (!problem) return undefined
    const LABELS = { decision: 'Needs a decision', shop: 'Waiting for Shop', approval: 'Waiting for approval', closed: 'Closed' } as const
    return { label: LABELS[problem.status], tone: problem.status === 'closed' ? 'success' : 'warning' }
  },
})

const route = useRoute()
const { byId, detailsFor } = useProblemCases()
const problem = computed(() => byId(String(route.params.id)))
const details = computed(() => (problem.value ? detailsFor(problem.value.id) : undefined))
useSeoMeta({ title: () => `${route.params.id} · Problem cases` })
</script>

<template>
  <div
    v-if="problem && details"
    class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.16fr)] xl:items-stretch"
  >
    <CasesSide
      label="Customer"
      :side="details.customer"
    >
      <template #avatar>
        <AdminAvatar
          :name="details.customer.name"
          :tone="details.customer.tone"
          size="sm"
        />
      </template>
    </CasesSide>

    <CasesSide
      label="Shop"
      :side="details.shop"
    >
      <template #avatar>
        <ShopsLogo
          :logo="details.shop.logo"
          size="md"
        />
      </template>
      <template #tag>
        <BaseTag
          :tone="details.shop.says.tone"
          size="lg"
          class="mt-3 self-start"
        >
          <IconX
            v-if="details.shop.says.tone === 'danger'"
            :size="12"
          />
          <IconCheck
            v-else
            :size="12"
          />
          {{ details.shop.says.label }}
        </BaseTag>
      </template>
    </CasesSide>

    <CasesDecision
      v-if="problem.status === 'decision'"
      class="md:col-span-2 xl:col-span-1 xl:self-start"
      :details="details"
    />
    <section
      v-else
      class="rounded-panel border border-line bg-surface p-5 text-[15px] leading-[1.5] text-soft md:col-span-2 xl:col-span-1 xl:self-start"
    >
      {{ problem.status === 'approval' ? 'The refund is waiting for approval. It closes once someone approves it.' : 'Waiting for the Shop to reply. You can decide once they do, or after 24 hours.' }}
    </section>
  </div>

  <AdminPlaceholder v-else />
</template>
