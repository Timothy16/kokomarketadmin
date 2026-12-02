<script setup lang="ts">
import type { OrderPerson } from '~/composables/useLiveOrders'

/**
 * Shop, rider and customer. With a phone: Call (phones only: a desktop can't dial, it shows the number)
 * and Message (WhatsApp). No phone: no buttons.
 */
defineProps<{ people: readonly OrderPerson[] }>()

const tel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
const whatsapp = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`
const button = 'grid size-[38px] shrink-0 place-items-center rounded-full bg-g-50 text-g-700 hover:bg-g-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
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
      <li
        v-for="person in people"
        :key="person.role"
        class="flex items-center gap-3.5 rounded-card border border-line p-3.5"
      >
        <span
          v-if="person.role === 'Shop' && !person.image"
          class="grid size-[46px] shrink-0 place-items-center rounded-full bg-chip text-soft"
          aria-hidden="true"
        >
          <IconStore :size="18" />
        </span>
        <AdminAvatar
          v-else
          :name="person.name"
          :src="person.image"
          tone="blue"
          size="lg"
        />
        <div class="min-w-0 flex-1 leading-[normal]">
          <p class="text-label font-normal text-soft">
            {{ person.role }}
          </p>
          <p class="mt-0.5 break-words text-[17px] font-bold text-ink">
            {{ person.name }}
          </p>
          <p
            v-if="person.line"
            class="mt-1 break-words text-[15px] text-soft"
          >
            {{ person.line }}
          </p>
        </div>
        <div
          v-if="person.phone"
          class="flex shrink-0 gap-1.5"
        >
          <a
            :href="tel(person.phone)"
            :class="[button, 'sm:hidden']"
            :aria-label="`Call ${person.name}, ${person.phone}`"
          >
            <IconCall />
          </a>
          <a
            :href="whatsapp(person.phone)"
            target="_blank"
            rel="noopener noreferrer"
            :class="button"
            :aria-label="`Message ${person.name} on WhatsApp (opens in a new tab)`"
          >
            <IconWhatsapp :size="17" />
          </a>
        </div>
      </li>
    </ul>
  </section>
</template>
