<!-- Amber note about approvals and access ("Team admins can ask for big actions…"). -->
<template>
  <p class="flex items-start gap-3 rounded-btn border border-warning-line bg-warning-bg px-4 py-3.5 text-sm leading-[1.45] text-warning">
    <IconInfo
      :size="18"
      class="mt-px shrink-0"
    />
    <span><slot /></span>
  </p>
</template>
