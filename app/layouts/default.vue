<script setup lang="ts">
const menuOpen = ref(false)
</script>

<!-- Signed-in admin app: dark sidebar (desktop) or slide-in menu (phones, tablets), top bar, bg-app content. -->
<template>
  <div class="min-h-dvh bg-app lg:flex">
    <AdminSidebar class="hidden lg:block" />
    <div class="flex min-w-0 flex-1 flex-col">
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
