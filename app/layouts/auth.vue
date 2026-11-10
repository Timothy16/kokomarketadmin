<!-- Admin log in / set password: light green glow, illustration left (desktop), card right. -->
<template>
  <div class="min-h-dvh bg-app bg-auth-glow bg-no-repeat">
    <main
      class="mx-auto flex min-h-dvh w-full max-w-[1440px] items-center justify-center px-4 pb-[max(32px,env(safe-area-inset-bottom))] pt-[max(32px,env(safe-area-inset-top))] sm:px-8 lg:justify-between lg:gap-10 lg:px-10 xl:gap-0 xl:pl-[84px] xl:pr-[134px]"
    >
      <slot />
    </main>
  </div>
</template>
