<script setup lang="ts">
import type { ApplicationCard } from '~/composables/useShops'

/** One application. Owner and payout aren't in the API yet ("Coming soon"). */
const props = defineProps<{ application: ApplicationCard }>()
const status = computed(() => applicationStatus(props.application.status))
const isPending = computed(() => props.application.status === 'pending')
const action = computed(() => (isPending.value ? 'Review' : 'Open'))
</script>

<template>
  <article
    class="flex flex-col rounded-card border border-line bg-surface p-[18px]"
    :aria-labelledby="`application-${application.id}`"
  >
    <div class="flex items-center gap-3.5">
      <ShopsLogo
        :logo="application.logo"
        size="lg"
      />
      <div class="min-w-0 leading-[normal]">
        <h3
          :id="`application-${application.id}`"
          class="truncate text-[17px] font-bold text-ink"
        >
          {{ application.name }}
        </h3>
        <p class="mt-1 truncate text-sm text-soft">
          {{ application.location }} · {{ application.vendor }}
        </p>
      </div>
    </div>
    <dl class="mt-4 text-[15px] leading-[normal]">
      <div class="flex items-center justify-between gap-3 border-b border-line py-2.5">
        <dt class="text-soft">
          Applied
        </dt>
        <dd class="font-semibold text-ink">
          {{ application.applied }}
        </dd>
      </div>
      <div
        v-for="label in ['Owner', 'Payout']"
        :key="label"
        class="flex items-center justify-between gap-3 border-b border-line py-2.5"
      >
        <dt class="text-soft">
          {{ label }}
        </dt>
        <dd>
          <BaseTag tone="warning">
            Coming soon
          </BaseTag>
        </dd>
      </div>
    </dl>
    <div class="mt-auto flex items-center justify-between gap-3 pt-4">
      <BaseTag :tone="status.tone">
        {{ status.label }}
      </BaseTag>
      <BaseButton
        :to="`/shops/applications/${application.id}`"
        :variant="isPending ? 'primary' : 'light'"
        size="md"
        class="px-[18px] text-[15px]"
        :aria-label="`${action} ${application.name}, ${application.location}`"
      >
        {{ action }}
      </BaseButton>
    </div>
  </article>
</template>
