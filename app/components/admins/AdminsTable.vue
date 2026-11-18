<script setup lang="ts">
import type { AdminAccount } from '~/composables/useAdminUsers'

const props = defineProps<{ admins: readonly AdminAccount[], loading?: boolean }>()
defineEmits<{ edit: [admin: AdminAccount] }>()

/** First load: skeleton rows. A reload after a change keeps the rows on screen. */
const skeleton = computed(() => props.loading && !props.admins.length)
const SKELETON_ROWS = 5
</script>

<!-- Desktop (xl): table. Smaller screens: one card per admin. -->
<template>
  <div>
    <div class="hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Admins
        </caption>
        <colgroup>
          <col class="w-[276px]">
          <col class="w-[164px]">
          <col>
          <col class="w-[150px]">
          <col class="w-[134px]">
          <col class="w-[86px]">
        </colgroup>
        <thead class="bg-table-head">
          <tr class="h-[46px] border-b border-line text-xs font-bold uppercase tracking-[0.03em] text-soft">
            <th
              scope="col"
              class="pl-[22px] font-bold"
            >
              Name
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Role
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Modules
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Status
            </th>
            <th
              scope="col"
              class="font-bold"
            >
              Added
            </th>
            <th
              scope="col"
              class="pr-[23px]"
            >
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody v-if="skeleton">
          <tr
            v-for="row in SKELETON_ROWS"
            :key="row"
            class="border-b border-line last:border-0"
          >
            <td class="h-[70px] py-3 pl-[22px] pr-3">
              <div class="flex items-center gap-3">
                <BaseSkeleton
                  circle
                  class="size-9 shrink-0"
                />
                <div class="min-w-0 flex-1">
                  <BaseSkeleton class="h-4 w-3/5" />
                  <BaseSkeleton class="mt-2 h-3 w-4/5" />
                </div>
              </div>
            </td>
            <td class="py-3 pr-3">
              <BaseSkeleton class="h-[22px] w-24 rounded-badge" />
            </td>
            <td class="py-3 pr-4">
              <div class="flex gap-2">
                <BaseSkeleton class="h-[22px] w-20 rounded-badge" />
                <BaseSkeleton class="h-[22px] w-28 rounded-badge" />
              </div>
            </td>
            <td class="py-3 pr-3">
              <BaseSkeleton class="h-4 w-20" />
            </td>
            <td class="py-3 pr-3">
              <BaseSkeleton class="h-4 w-16" />
            </td>
            <td class="py-3 pr-[23px]">
              <BaseSkeleton class="ml-auto h-4 w-8" />
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr
            v-for="admin in admins"
            :key="admin.id"
            class="border-b border-line last:border-0"
          >
            <td class="h-[70px] py-3 pl-[22px] pr-3">
              <div class="flex items-center gap-3">
                <AdminAvatar
                  :name="admin.firstName"
                  :tone="admin.tone"
                />
                <div class="min-w-0">
                  <p
                    class="truncate text-[15px] font-semibold leading-[normal]"
                    :class="admin.status === 'deactivated' ? 'text-soft' : 'text-ink'"
                  >
                    {{ fullName(admin) }}
                  </p>
                  <p class="mt-0.5 truncate text-table leading-[normal] text-soft">
                    {{ admin.email }}
                  </p>
                </div>
              </div>
            </td>
            <td class="py-3 pr-3">
              <AdminsRoleTag :role="admin.role" />
            </td>
            <td class="py-3 pr-4">
              <div class="flex flex-wrap gap-2">
                <AdminsModuleChips
                  :role="admin.role"
                  :modules="admin.modules"
                />
              </div>
            </td>
            <td class="py-3 pr-3">
              <AdminsStatus :status="admin.status" />
            </td>
            <td class="py-3 pr-3 text-sm leading-[normal] text-soft">
              {{ formatLastActive(admin.createdAt) }}
            </td>
            <td class="py-3 pr-[23px] text-right">
              <span
                v-if="admin.role === 'super-admin'"
                class="inline-flex items-center gap-1.5 text-[15px] font-semibold leading-[normal] text-faint"
              >
                <IconLock :size="15" />
                Owner
              </span>
              <button
                v-else
                type="button"
                class="-mr-1.5 rounded-sm px-1.5 py-1 text-[15px] font-bold leading-[normal] text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
                :aria-label="`Edit ${fullName(admin)}`"
                @click="$emit('edit', admin)"
              >
                Edit
              </button>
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
        v-for="row in SKELETON_ROWS - 1"
        :key="row"
        class="rounded-card border border-line bg-surface p-4"
      >
        <div class="flex items-center gap-3">
          <BaseSkeleton
            circle
            class="size-9 shrink-0"
          />
          <div class="min-w-0 flex-1">
            <BaseSkeleton class="h-4 w-1/2" />
            <BaseSkeleton class="mt-2 h-3 w-3/4" />
          </div>
          <BaseSkeleton class="h-[34px] w-14 rounded-row" />
        </div>
        <div class="mt-3 flex gap-1.5">
          <BaseSkeleton class="h-[22px] w-24 rounded-badge" />
          <BaseSkeleton class="h-[22px] w-20 rounded-badge" />
        </div>
        <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <BaseSkeleton class="h-4 w-20" />
          <BaseSkeleton class="h-4 w-14" />
        </div>
      </li>
    </ul>

    <ul
      v-else
      class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
    >
      <li
        v-for="admin in admins"
        :key="admin.id"
        class="rounded-card border border-line bg-surface p-4"
      >
        <div class="flex items-center gap-3">
          <AdminAvatar
            :name="admin.firstName"
            :tone="admin.tone"
          />
          <div class="min-w-0 flex-1">
            <h3
              class="truncate text-[15px] font-semibold leading-[normal]"
              :class="admin.status === 'deactivated' ? 'text-soft' : 'text-ink'"
            >
              {{ fullName(admin) }}
            </h3>
            <p class="mt-0.5 truncate text-table leading-[normal] text-soft">
              {{ admin.email }}
            </p>
          </div>
          <span
            v-if="admin.role === 'super-admin'"
            class="inline-flex items-center gap-1.5 text-sm font-semibold text-faint"
          >
            <IconLock :size="14" />
            Owner
          </span>
          <BaseButton
            v-else
            variant="light"
            size="sm"
            :aria-label="`Edit ${fullName(admin)}`"
            @click="$emit('edit', admin)"
          >
            Edit
          </BaseButton>
        </div>
        <div class="mt-3 flex flex-wrap gap-1.5">
          <AdminsRoleTag :role="admin.role" />
          <AdminsModuleChips
            :role="admin.role"
            :modules="admin.modules"
          />
        </div>
        <div class="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <AdminsStatus :status="admin.status" />
          <span class="text-table text-soft">
            <span class="sr-only">Added: </span>{{ formatLastActive(admin.createdAt) }}
          </span>
        </div>
      </li>
    </ul>

    <p
      v-if="skeleton"
      class="sr-only"
      role="status"
    >
      Loading admins…
    </p>
    <p
      v-else-if="!admins.length"
      class="rounded-card border border-line bg-surface px-5 py-10 text-center text-body text-soft"
      role="status"
    >
      No admins here.
    </p>
  </div>
</template>
