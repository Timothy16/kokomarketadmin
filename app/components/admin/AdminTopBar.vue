<script setup lang="ts">
defineProps<{ menuOpen: boolean }>()
defineEmits<{ openMenu: [] }>()

const title = useAdminTitle()
const route = useRoute()
const breadcrumbs = computed(() => {
  const crumb = route.meta.adminBreadcrumb
  if (!crumb) return []
  if (typeof crumb === 'function') return crumb()
  return Array.isArray(crumb) ? crumb : [crumb]
})
const action = computed(() => route.meta.adminAction)
const actions = computed(() => route.meta.adminActions)
const showSearch = computed(() => route.meta.adminSearch !== false && !action.value && !actions.value)
const titleTag = computed(() => route.meta.adminTitleTag?.())

// TODO: connect API. Overview periods are display-only: Today stays selected.
const PERIODS = [
  { value: 'today' as const, label: 'Today' },
  { value: 'week' as const, label: 'This week' },
  { value: 'month' as const, label: 'This month' },
]

// TODO: global search and notifications are not designed yet; both are display-only.
const query = ref('')
</script>

<!-- 76 high on desktop, 64 on phones (menu button + title + bell). -->
<template>
  <header class="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-4 pt-[env(safe-area-inset-top)] md:px-8 lg:h-topbar">
    <button
      type="button"
      class="-ml-1.5 grid size-[38px] shrink-0 place-items-center rounded-full text-ink hover:bg-chip focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 lg:hidden"
      aria-label="Open menu"
      aria-controls="admin-menu"
      :aria-expanded="menuOpen"
      @click="$emit('openMenu')"
    >
      <IconMenuLines :size="20" />
    </button>

    <div class="flex min-w-0 flex-1 items-center gap-2.5">
      <template
        v-for="crumb in breadcrumbs"
        :key="crumb.to"
      >
        <NuxtLink
          :to="crumb.to"
          class="hidden shrink-0 rounded-sm text-[15px] font-medium leading-[normal] text-soft hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:block"
        >
          {{ crumb.label }}
        </NuxtLink>
        <IconChevronRight
          :size="16"
          class="hidden shrink-0 text-faint sm:block"
        />
      </template>
      <h1 class="truncate text-[20px] font-extrabold leading-[normal] tracking-[-0.03em] text-ink lg:text-page-title lg:leading-[normal]">
        {{ title }}
      </h1>
      <BaseTag
        v-if="titleTag"
        :tone="titleTag.tone"
        size="lg"
        class="hidden sm:inline-flex"
      >
        {{ titleTag.label }}
      </BaseTag>
    </div>

    <div class="flex shrink-0 items-center gap-3">
      <BaseSegmented
        v-if="route.meta.adminPeriods"
        model-value="today"
        :options="PERIODS"
        label="Period"
        variant="soft"
        class="hidden md:flex"
      />
      <form
        v-if="showSearch"
        role="search"
        class="relative hidden w-[300px] lg:block"
        @submit.prevent
      >
        <label
          for="admin-search"
          class="sr-only"
        >Search</label>
        <IconSearch class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
        <input
          id="admin-search"
          v-model="query"
          type="search"
          name="q"
          placeholder="Search orders, Shops, customers"
          autocomplete="off"
          class="h-10 w-full rounded-input border border-line bg-surface pl-10 pr-3 text-sm leading-[normal] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus"
        >
      </form>
      <!-- Phones and tablets get these in a sticky bar at the bottom of the page. -->
      <SupportRequestActions
        v-if="actions === 'support-request'"
        class="hidden xl:flex"
      />
      <!-- TODO: connect API. Page actions (e.g. Statement) are display only for now. -->
      <button
        v-else-if="action"
        type="button"
        class="flex size-10 items-center justify-center gap-2 rounded-input border-[1.5px] border-field bg-surface text-[15px] font-bold leading-[normal] text-g-700 transition-colors hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:h-[46px] sm:w-auto sm:px-5"
        :aria-label="action.label"
      >
        <IconDownload :size="18" />
        <span class="hidden sm:inline">{{ action.label }}</span>
      </button>
      <button
        v-else-if="!actions"
        type="button"
        class="relative grid size-10 place-items-center rounded-full border border-line bg-surface text-ink hover:bg-g-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        aria-label="Notifications, new"
      >
        <IconBell />
        <span
          class="absolute right-2.5 top-2 size-2 rounded-full bg-danger-solid ring-2 ring-surface"
          aria-hidden="true"
        />
      </button>
    </div>
  </header>
</template>
