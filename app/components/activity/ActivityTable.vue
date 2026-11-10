<script setup lang="ts">
import type { Admin } from '~/composables/useAdmins'
import type { LogEntry } from '~/composables/useActivityLog'

defineProps<{ entries: readonly (LogEntry & { person?: Admin })[] }>()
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
          <col class="w-[14.5%]">
          <col class="w-[19.5%]">
          <col class="w-[15.6%]">
          <col>
          <col class="w-[12.8%]">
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
              class="font-bold"
            >
              What they did
            </th>
            <th
              scope="col"
              class="pr-[22px] font-bold"
            >
              Device
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="entry in entries"
            :key="entry.id"
            class="border-b border-line last:border-0"
          >
            <td class="h-[60px] py-2 pl-[22px] pr-3 text-[15px] leading-[normal] text-soft">
              {{ entry.time }}
            </td>
            <td class="py-2 pr-3">
              <span class="flex items-center gap-2.5">
                <AdminAvatar
                  :name="entry.person?.firstName ?? entry.admin"
                  :src="entry.person?.avatar"
                  :tone="entry.person?.tone"
                  size="row"
                />
                <span class="truncate text-[15px] font-semibold leading-[normal] text-ink">
                  {{ entry.person ? fullName(entry.person) : entry.admin }}
                </span>
              </span>
            </td>
            <td class="py-2 pr-3">
              <BaseTag size="lg">
                {{ entry.module }}
              </BaseTag>
            </td>
            <td class="py-2 pr-4 text-[15px] leading-[1.35] text-ink">
              <template
                v-for="(part, index) in entry.did"
                :key="index"
              >
                <strong
                  v-if="part.strong"
                  class="font-bold"
                >{{ part.text }}</strong>
                <template v-else>
                  {{ part.text }}
                </template>
              </template>
            </td>
            <td class="py-2 pr-[22px] text-sm leading-[normal] text-faint">
              {{ entry.device }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
      <li
        v-for="entry in entries"
        :key="entry.id"
        class="rounded-card border border-line bg-surface p-4"
      >
        <div class="flex items-center gap-2.5">
          <AdminAvatar
            :name="entry.person?.firstName ?? entry.admin"
            :src="entry.person?.avatar"
            :tone="entry.person?.tone"
            size="row"
          />
          <span class="min-w-0 flex-1 truncate text-[15px] font-semibold leading-[normal] text-ink">
            {{ entry.person ? fullName(entry.person) : entry.admin }}
          </span>
          <span class="shrink-0 text-sm text-soft">{{ entry.time }}</span>
        </div>
        <p class="mt-3 text-[15px] leading-[1.4] text-ink">
          <template
            v-for="(part, index) in entry.did"
            :key="index"
          >
            <strong
              v-if="part.strong"
              class="font-bold"
            >{{ part.text }}</strong>
            <template v-else>
              {{ part.text }}
            </template>
          </template>
        </p>
        <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <BaseTag size="lg">
            {{ entry.module }}
          </BaseTag>
          <span class="text-sm text-faint">{{ entry.device }}</span>
        </div>
      </li>
    </ul>
  </div>
</template>
