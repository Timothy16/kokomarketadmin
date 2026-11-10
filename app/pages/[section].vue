<script setup lang="ts">
// Sidebar pages that are not designed yet: /live-orders, /riders, /approvals, …
definePageMeta({
  validate: route => typeof route.params.section === 'string' && route.params.section in PLACEHOLDER_SECTIONS,
  adminTitle: () => PLACEHOLDER_SECTIONS[String(useRoute().params.section)] ?? '',
})

const route = useRoute()
useSeoMeta({ title: () => PLACEHOLDER_SECTIONS[String(route.params.section)] ?? '' })
</script>

<template>
  <AdminPlaceholder />
</template>
