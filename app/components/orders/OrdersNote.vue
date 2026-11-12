<!-- Light green rule note with a clock ("Shops have 5 minutes to accept…"). Bold parts via <strong>. -->
<template>
  <p class="flex items-start gap-3 rounded-card bg-g-50 px-4 py-3.5 text-[15px] leading-[1.45] text-soft md:px-[21px] [&_strong]:font-bold [&_strong]:text-ink">
    <IconClock
      :size="17"
      class="mt-px shrink-0 text-g-700"
    />
    <span><slot /></span>
  </p>
</template>
