<script setup lang="ts">
import type { OrderDetails } from '~/composables/useLiveOrders'

/** Shop, rider and customer with call buttons. TODO: calling is display-only for now. */
defineProps<{ details: OrderDetails }>()

const { failed, imageRef, onError } = useImageFallback('/images/demo/kitchenette-logo.png')
</script>

<template>
  <section
    class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
    aria-labelledby="people-heading"
  >
    <h2
      id="people-heading"
      class="text-[17px] font-bold leading-[normal] text-ink"
    >
      People
    </h2>
    <ul class="mt-4 flex flex-col gap-2.5">
      <li class="flex items-center gap-3.5 rounded-card border border-line p-3.5">
        <span
          class="grid size-[42px] shrink-0 place-items-center overflow-hidden rounded-full bg-chip text-soft"
          aria-hidden="true"
        >
          <NuxtImg
            v-if="details.shop.logo && !failed"
            ref="imageRef"
            :src="details.shop.logo"
            alt=""
            width="42"
            height="42"
            densities="x1 x2"
            class="size-full object-contain"
            @error="onError"
          />
          <IconStore
            v-else
            :size="18"
          />
        </span>
        <div class="min-w-0 flex-1 leading-[normal]">
          <p class="text-label font-normal text-soft">
            Shop
          </p>
          <p class="mt-0.5 text-[17px] font-bold text-ink">
            {{ details.shop.name }}
          </p>
          <p class="mt-1 text-[15px] text-soft">
            {{ details.shop.line }}
          </p>
        </div>
        <div class="flex shrink-0 gap-1.5">
          <button
            type="button"
            class="grid size-[38px] place-items-center rounded-full bg-g-50 text-g-700 hover:bg-g-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :aria-label="`Call ${details.shop.name}`"
          >
            <IconCall />
          </button>
          <button
            type="button"
            class="grid size-[38px] place-items-center rounded-full bg-g-50 text-g-700 hover:bg-g-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :aria-label="`WhatsApp ${details.shop.name}`"
          >
            <IconWhatsapp :size="17" />
          </button>
        </div>
      </li>

      <li
        v-for="person in [
          details.rider ? { role: 'Rider', ...details.rider } : null,
          { role: 'Customer', ...details.customer },
        ].filter(Boolean)"
        :key="person!.role"
        class="flex items-center gap-3.5 rounded-card border border-line p-3.5"
      >
        <AdminAvatar
          :name="person!.name"
          :src="person!.photo"
          tone="blue"
          size="lg"
        />
        <div class="min-w-0 flex-1 leading-[normal]">
          <p class="text-label font-normal text-soft">
            {{ person!.role }}
          </p>
          <p class="mt-0.5 text-[17px] font-bold text-ink">
            {{ person!.name }}
          </p>
          <p class="mt-1 text-[15px] text-soft">
            {{ person!.line }}
          </p>
        </div>
        <button
          type="button"
          class="grid size-[38px] shrink-0 place-items-center rounded-full bg-g-50 text-g-700 hover:bg-g-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          :aria-label="`Call ${person!.role.toLowerCase()}`"
        >
          <IconCall />
        </button>
      </li>
    </ul>
  </section>
</template>
