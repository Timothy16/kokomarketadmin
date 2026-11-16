<script setup lang="ts">
/** Reports: 30-day totals, orders per day, top Shops and CSV downloads (display only). */
const maxShop = Math.max(...REPORT.topShops.map(shop => shop.amount))
</script>

<template>
  <div>
    <ul class="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-5">
      <AdminStat
        v-for="stat in REPORT.stats"
        :key="stat.label"
        :label="stat.label"
        :value="stat.value"
        :note="stat.note"
        :note-tone="'noteTone' in stat ? stat.noteTone : 'soft'"
      />
    </ul>

    <div class="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <PaymentsChart :days="REPORT.days" />

      <section
        class="rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
        aria-labelledby="top-shops"
      >
        <h2
          id="top-shops"
          class="text-lg font-bold leading-[normal] text-ink"
        >
          Top Shops · 30 days
        </h2>
        <ol class="mt-5 flex flex-col gap-4">
          <li
            v-for="shop in REPORT.topShops"
            :key="shop.name"
            class="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_72px] items-center gap-3 text-[15px] leading-[normal] sm:gap-4"
          >
            <span class="truncate font-medium text-ink">{{ shop.name }}</span>
            <svg
              class="h-3 w-full"
              aria-hidden="true"
            >
              <rect
                :width="`${(shop.amount / maxShop) * 100}%`"
                height="100%"
                rx="6"
                class="fill-g-500"
              />
            </svg>
            <span class="text-right font-bold text-ink">KSh {{ shop.amount.toFixed(1) }}M</span>
          </li>
        </ol>
      </section>
    </div>

    <section
      class="mt-4 rounded-panel border border-line bg-surface p-5 sm:p-[22px]"
      aria-labelledby="downloads"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line pb-4">
        <h2
          id="downloads"
          class="text-lg font-bold leading-[normal] text-ink"
        >
          Downloads
        </h2>
        <p class="text-[15px] font-medium text-soft">
          Pick dates, get CSV
        </p>
      </div>
      <!-- TODO: connect API. Downloads are display only for now. -->
      <ul>
        <li
          v-for="file in REPORT.downloads"
          :key="file.id"
          class="flex items-center gap-3 border-b border-line py-3.5 last:border-0 last:pb-0 sm:gap-4"
        >
          <span
            class="grid size-9 shrink-0 place-items-center rounded-sm bg-g-50 text-[10px] font-bold uppercase text-g-700"
            aria-hidden="true"
          >csv</span>
          <div class="min-w-0 flex-1 leading-[normal]">
            <h3 class="text-base font-bold text-ink">
              {{ file.title }}
            </h3>
            <p class="mt-1 text-sm leading-[1.4] text-soft">
              {{ file.sub }}
            </p>
          </div>
          <button
            type="button"
            class="flex shrink-0 items-center justify-center gap-1.5 rounded-sm px-1 py-0.5 text-[15px] max-sm:-my-2 max-sm:size-10 font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :aria-label="`Download ${file.title} CSV`"
          >
            <IconDownload :size="16" />
            <span class="hidden sm:inline">Download</span>
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>
