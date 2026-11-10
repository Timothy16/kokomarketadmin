<script setup lang="ts">
// Placeholder until the dashboard is designed.
definePageMeta({ middleware: 'auth' })

useHead({ title: 'Home' })
</script>

<template>
  <main class="grid min-h-dvh grid-cols-1 place-items-center bg-app p-8">
    <div class="flex flex-col items-center gap-4 text-center">
      <NuxtImg
        src="/images/demo/logo-mark-green.png"
        alt=""
        width="56"
        height="56"
        densities="x1 x2"
      />
      <h1 class="text-h1 text-ink">
        Koko Market Admin
      </h1>
      <BaseTag tone="warning">
        Coming soon
      </BaseTag>
    </div>
  </main>
</template>
