<script setup lang="ts">
import type { ShopApplication } from '~/composables/useShops'

const props = defineProps<{ application: ShopApplication }>()
const status = computed(() => applicationStatus(props.application))
const link = computed(() => `/shops/applications/${props.application.id}`)
</script>

<template>
  <article
    class="flex flex-col rounded-card border bg-surface p-[18px]"
    :class="status === 'new' ? 'border-g-500' : 'border-line'"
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
          {{ application.type }} · {{ application.area }}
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
      <div class="flex items-center justify-between gap-3 border-b border-line py-2.5">
        <dt class="text-soft">
          Owner
        </dt>
        <dd class="font-semibold text-ink">
          {{ application.owner }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-3 border-b border-line py-2.5">
        <dt class="text-soft">
          Payout
        </dt>
        <dd class="font-semibold text-ink">
          {{ application.payout }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-3 border-b border-line py-2.5">
        <dt class="text-soft">
          Documents
        </dt>
        <dd><ShopsDocBar :documents="application.documents" /></dd>
      </div>
    </dl>
    <div class="mt-auto flex items-center justify-between gap-3 pt-4">
      <BaseTag :tone="APPLICATION_STATUS[status].tone">
        {{ APPLICATION_STATUS[status].label }}
      </BaseTag>
      <BaseButton
        :to="link"
        :variant="status === 'waiting' ? 'light' : 'primary'"
        size="md"
        class="px-[18px] text-[15px]"
        :aria-label="`${status === 'waiting' ? 'Open' : 'Review'} ${application.name}`"
      >
        {{ status === 'waiting' ? 'Open' : 'Review' }}
      </BaseButton>
    </div>
  </article>
</template>
