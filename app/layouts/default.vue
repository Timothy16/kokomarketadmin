<script setup lang="ts">
const menuOpen = ref(false)
// Live Orders data for the sidebar badge, reminders and the board (every 30 seconds).
useLiveOrdersPoll()
</script>

<!-- Signed-in admin app: dark sidebar (desktop) or slide-in menu (phones, tablets), top bar, bg-app content. -->
<template>
  <div class="min-h-dvh bg-app">
    <!-- Fixed to the viewport on desktop: only the content area scrolls. -->
    <AdminSidebar class="hidden lg:block" />
    <div class="flex min-h-dvh min-w-0 flex-col lg:pl-sidebar-admin">
      <AdminTopBar
        :menu-open="menuOpen"
        @open-menu="menuOpen = true"
      />
      <main class="flex-1 px-4 pb-10 pt-5 md:px-8 md:pt-7">
        <slot />
      </main>
    </div>
    <AdminMobileNav
      v-model:open="menuOpen"
      class="lg:hidden"
    />
    <AdminToaster />
  </div>
</template>
