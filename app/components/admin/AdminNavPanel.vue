<script setup lang="ts">
/** Sidebar content: logo, grouped nav, signed-in admin. Used by the desktop sidebar and the phone menu. */
const { groups, isActive } = useAdminNav()
const { me } = useAdmins()
const { logOut } = useAdminSession()
const home = useHomePath()
const loggingOut = ref(false)

async function onLogOut() {
  loggingOut.value = true
  try {
    await logOut()
  }
  finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <div class="flex min-h-full flex-col px-3.5 pb-4 pt-6">
    <NuxtLink
      :to="home"
      class="self-start rounded-input px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-300"
      aria-label="Koko Market Admin, start page"
    >
      <AuthLogo tone="dark" />
    </NuxtLink>

    <nav
      class="mt-6"
      aria-label="Main"
    >
      <div
        v-for="(group, index) in groups"
        :key="group.label ?? index"
        :class="{ 'mt-4': index > 0 }"
      >
        <h2
          v-if="group.label"
          class="mb-2 px-3 text-overline uppercase leading-[normal] text-group-label"
        >
          {{ group.label }}
        </h2>
        <ul class="flex flex-col gap-0.5">
          <li
            v-for="item in group.items"
            :key="item.to"
          >
            <NuxtLink
              :to="item.to"
              class="flex h-[42px] items-center gap-3 rounded-nav-admin px-3 text-[15px] leading-[normal] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-300"
              :class="isActive(item.to) ? 'bg-g-700 font-semibold text-white' : 'font-medium text-nav-text hover:bg-g-800 hover:text-white'"
              :aria-current="isActive(item.to) ? 'page' : undefined"
            >
              <AdminNavIcon
                :name="item.icon"
                class="shrink-0"
              />
              <span class="flex-1 truncate">{{ item.label }}</span>
              <span
                v-if="item.badge"
                class="grid h-[22px] min-w-[22px] place-items-center rounded-full px-1.5 text-badge leading-none"
                :class="item.badge.tone === 'danger' ? 'bg-danger-solid text-white' : 'bg-warning-solid text-g-900'"
              >
                {{ item.badge.count }}<span class="sr-only"> {{ item.badge.label }}</span>
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </nav>

    <div class="mt-auto pt-6">
      <div class="flex items-center gap-3 rounded-btn bg-g-800 p-3">
        <AdminAvatar
          :name="me.firstName"
          :src="me.avatar"
          :tone="me.tone"
          size="sm"
        />
        <div class="min-w-0 flex-1">
          <p class="truncate text-[15px] font-semibold leading-[normal] text-white">
            {{ fullName(me) }}
          </p>
          <p class="mt-0.5 truncate text-label font-normal leading-[normal] text-muted-dark">
            {{ ROLE_LABELS[me.role] }}
          </p>
        </div>
        <button
          type="button"
          class="grid size-[38px] shrink-0 place-items-center rounded-full text-muted-dark transition-colors hover:bg-g-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-300 disabled:opacity-60"
          aria-label="Log out"
          title="Log out"
          :disabled="loggingOut"
          @click="onLogOut"
        >
          <IconLogOut :size="18" />
        </button>
      </div>
    </div>
  </div>
</template>
