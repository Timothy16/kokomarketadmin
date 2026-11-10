<script setup lang="ts">
import type { AdminNavIcon } from '~/composables/useAdminNav'

withDefaults(defineProps<{ name: AdminNavIcon, size?: number }>(), { size: 20 })
</script>

<template>
  <IconGrid
    v-if="name === 'overview'"
    :size="size"
  />
  <IconBike
    v-else-if="name === 'live-orders'"
    :size="size"
  />
  <IconRoute
    v-else-if="name === 'riders'"
    :size="size"
  />
  <IconHeadset
    v-else-if="name === 'customer-support'"
    :size="size"
  />
  <IconFlag
    v-else-if="name === 'problem-cases'"
    :size="size"
  />
  <IconCard
    v-else-if="name === 'payments'"
    :size="size"
  />
  <IconWallet
    v-else-if="name === 'payouts'"
    :size="size"
  />
  <IconStore
    v-else-if="name === 'vendors'"
    :size="size"
  />
  <IconSliders
    v-else-if="name === 'marketplace-settings'"
    :size="size"
  />
  <IconCheckSquare
    v-else-if="name === 'approvals'"
    :size="size"
  />
  <IconUsers
    v-else-if="name === 'admin-management'"
    :size="size"
  />
  <IconHistory
    v-else
    :size="size"
  />
</template>
