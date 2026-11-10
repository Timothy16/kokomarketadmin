<script setup lang="ts">
/** Koko Market Admin logo. `dark` = on the green sidebar (white name, mint "Admin"). */
withDefaults(defineProps<{ tone?: 'light' | 'dark' }>(), { tone: 'light' })
</script>

<template>
  <div class="flex items-center gap-2.5">
    <span class="grid size-10 shrink-0 place-items-center rounded-input bg-g-50">
      <NuxtImg
        src="/images/demo/logo-mark-green.png"
        alt=""
        width="22"
        height="22"
        densities="x1 x2"
        class="size-[22px]"
      />
    </span>
    <span class="flex flex-col pt-px">
      <span
        class="text-[19px] font-extrabold leading-[19px] tracking-[-0.03em]"
        :class="tone === 'dark' ? 'text-white' : 'text-ink'"
      >Koko Market</span>
      <span
        class="mt-1 text-[11.5px] font-bold uppercase leading-[normal] tracking-[0.08em]"
        :class="tone === 'dark' ? 'text-g-300' : 'text-g-500'"
      >Admin</span>
    </span>
  </div>
</template>
