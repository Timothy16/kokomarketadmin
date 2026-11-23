<script setup lang="ts">
import type { ActivityEntry } from '~/composables/useActivityLog'

const props = defineProps<{ entries: readonly ActivityEntry[], loading?: boolean }>()

const SKELETON_ROWS = 8
/** Each page replaces the last, so a new page shows the skeleton too. */
const skeleton = computed(() => props.loading)
</script>

<!-- Desktop (xl): table. Smaller screens: one card per entry. -->
<template>
  <div>
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Activity log
        </caption>
        <colgroup>
          <col class="w-[17%]">
          <col class="w-[22%]">
          <col class="w-[17%]">
          <col>
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[46px] border-b border-line text-xs uppercase tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[22px] font-bold"
            >
              Time
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Admin
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Module
            </th>
            <th
              scope="col"
              class="pr-[22px] font-bold"
            >
              What they did
            </th>
          </tr>
        </thead>
        <tbody v-if="skeleton">
          <tr
            v-for="row in SKELETON_ROWS"
            :key="row"
            class="border-b border-line last:border-0"
          >
            <td class="h-[60px] py-2 pl-[22px] pr-3">
              <BaseSkeleton class="h-4 w-28" />
            </td>
            <td class="py-2 pr-3">
              <span class="flex items-center gap-2.5">
                <BaseSkeleton
                  circle
                  class="size-7 shrink-0"
                />
                <BaseSkeleton class="h-4 w-32" />
              </span>
            </td>
            <td class="py-2 pr-3">
              <BaseSkeleton class="h-[26px] w-32 rounded-badge" />
            </td>
            <td class="py-2 pr-[22px]">
              <BaseSkeleton
                class="h-4"
                :class="row % 2 ? 'w-3/5' : 'w-2/5'"
              />
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr
            v-for="entry in entries"
            :key="entry.id"
            class="border-b border-line last:border-0"
          >
            <td class="h-[60px] py-2 pl-[22px] pr-3 text-[15px] leading-[normal] text-soft">
              <time :datetime="entry.createdAt">{{ entry.time }}</time>
            </td>
            <td class="py-2 pr-3">
              <span class="flex items-center gap-2.5">
                <AdminAvatar
                  :name="entry.actorName"
                  :tone="entry.actorTone"
                  size="row"
                />
                <span class="truncate text-[15px] font-semibold leading-[normal] text-ink">
                  {{ entry.actorName }}
                </span>
              </span>
            </td>
            <td class="py-2 pr-3">
              <BaseTag size="lg">
                {{ entry.module }}
              </BaseTag>
            </td>
            <td class="py-2 pr-[22px] text-[15px] leading-[1.35] text-ink">
              {{ entry.summary }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul
      v-if="skeleton"
      class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
    >
      <li
        v-for="row in SKELETON_ROWS / 2"
        :key="row"
        class="rounded-card border border-line bg-surface p-4"
      >
        <div class="flex items-center gap-2.5">
          <BaseSkeleton
            circle
            class="size-7 shrink-0"
          />
          <BaseSkeleton class="h-4 flex-1" />
          <BaseSkeleton class="h-4 w-24 shrink-0" />
        </div>
        <BaseSkeleton class="mt-3.5 h-4 w-4/5" />
        <div class="mt-3 border-t border-line pt-3">
          <BaseSkeleton class="h-[26px] w-32 rounded-badge" />
        </div>
      </li>
    </ul>
    <ul
      v-else
      class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
    >
      <li
        v-for="entry in entries"
        :key="entry.id"
        class="rounded-card border border-line bg-surface p-4"
      >
        <div class="flex items-center gap-2.5">
          <AdminAvatar
            :name="entry.actorName"
            :tone="entry.actorTone"
            size="row"
          />
          <span class="min-w-0 flex-1 truncate text-[15px] font-semibold leading-[normal] text-ink">
            {{ entry.actorName }}
          </span>
          <time
            :datetime="entry.createdAt"
            class="shrink-0 text-sm text-soft"
          >{{ entry.time }}</time>
        </div>
        <p class="mt-3 text-[15px] leading-[1.4] text-ink">
          {{ entry.summary }}
        </p>
        <div class="mt-3 border-t border-line pt-3">
          <BaseTag size="lg">
            {{ entry.module }}
          </BaseTag>
        </div>
      </li>
    </ul>

    <p
      v-if="skeleton"
      class="sr-only"
      role="status"
    >
      Loading activity…
    </p>
  </div>
</template>
