<script setup lang="ts">
definePageMeta({
  // "Good evening, James" in Nairobi time.
  adminTitle: () => `${greeting()}, ${useAdmins().me.value.firstName}`,
  adminPeriods: true,
})
useSeoMeta({ title: 'Overview' })

const { byHour, nowHour } = useOverview()
</script>

<template>
  <div>
    <OverviewStats />
    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,640fr)_minmax(0,458fr)]">
      <div class="flex min-w-0 flex-col gap-5">
        <OverviewHourChart
          :values="byHour"
          :now-hour="nowHour"
        />
        <OverviewPeriods />
      </div>
      <OverviewNeeds />
    </div>
  </div>
</template>
