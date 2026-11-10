<!-- "What needs approval": which big actions go to Approvals, and who can approve. -->
<template>
  <aside
    class="rounded-panel border border-line bg-surface px-5 pb-6 pt-6"
    aria-labelledby="rules-heading"
  >
    <h2
      id="rules-heading"
      class="text-[17px] font-bold leading-[normal] text-ink"
    >
      What needs approval
    </h2>
    <dl class="mt-3">
      <div
        v-for="rule in APPROVAL_RULES"
        :key="rule.action"
        class="flex items-center justify-between gap-3 border-b border-line py-2.5"
      >
        <dt class="text-[15px] leading-[normal] text-ink">
          {{ rule.action }}
        </dt>
        <dd class="text-sm font-bold leading-[normal] text-soft">
          {{ rule.module }}
        </dd>
      </div>
    </dl>
    <p class="mt-4 text-[15px] leading-[1.6] text-soft">
      Anyone with the module can ask. Only the Super admin or an Operations Manager can approve.
    </p>
  </aside>
</template>
