<script setup lang="ts">
const { toasts, dismiss } = useToast()
</script>

<!-- Always in the page so screen readers hear new messages (polite live region). -->
<template>
  <div
    class="pointer-events-none fixed inset-x-4 top-[max(16px,env(safe-area-inset-top))] z-50 flex flex-col items-center gap-2"
    role="status"
    aria-live="polite"
  >
    <TransitionGroup
      enter-from-class="-translate-y-4 opacity-0"
      enter-active-class="transition duration-500 ease-out-expo"
      leave-to-class="-translate-y-2 opacity-0"
      leave-active-class="transition duration-200"
    >
      <p
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex max-w-[480px] items-center gap-2.5 rounded-input bg-g-900 py-3 pl-4 pr-2 text-sm font-medium leading-[1.4] text-white shadow-drawer"
      >
        <IconBell
          v-if="toast.icon === 'bell'"
          class="shrink-0 text-g-300"
        />
        <IconCheckCircleSolid
          v-else
          class="shrink-0 text-g-300"
        />
        <span class="flex-1">{{ toast.message }}</span>
        <NuxtLink
          v-if="toast.action"
          :to="toast.action.to"
          class="shrink-0 rounded-sm px-2 py-1 font-bold text-g-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-300"
          @click="dismiss(toast.id)"
        >
          {{ toast.action.label }}
        </NuxtLink>
        <button
          type="button"
          class="grid size-7 shrink-0 place-items-center rounded-full text-nav-text hover:bg-g-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-300"
          aria-label="Dismiss"
          @click="dismiss(toast.id)"
        >
          <IconX :size="14" />
        </button>
      </p>
    </TransitionGroup>
  </div>
</template>
