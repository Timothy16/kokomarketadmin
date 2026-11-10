<script setup lang="ts">
definePageMeta({ adminTitle: 'Live orders' })
useSeoMeta({ title: 'Live orders' })

// Team admins get the simpler view; Super admin and Operations Managers get the full board.
const { me } = useAdmins()
</script>

<template>
  <OrdersBoard v-if="isManager(me.role)" />
  <OrdersTeam v-else />
</template>
