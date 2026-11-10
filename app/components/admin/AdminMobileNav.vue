<script setup lang="ts">
/** Phones and tablets: the sidebar slides in from the left (native <dialog>: focus trap, Esc). */
const open = defineModel<boolean>('open', { default: false })
const dialog = ref<HTMLDialogElement | null>(null)
const { visible, onCancel } = useDialogTransition(dialog, open)

// Close after choosing a page.
const route = useRoute()
watch(() => route.fullPath, () => (open.value = false))
</script>

<template>
  <dialog
    id="admin-menu"
    ref="dialog"
    aria-label="Menu"
    class="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
    @cancel="onCancel"
    @close="open = false"
  >
    <div
      class="absolute inset-0 bg-overlay transition-opacity ease-out"
      :class="visible ? 'opacity-100 duration-500' : 'opacity-0 duration-300'"
      aria-hidden="true"
      @click="open = false"
    />
    <div
      class="absolute inset-y-0 left-0 w-sidebar-admin max-w-[85vw] overflow-y-auto bg-g-900 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] transition-transform will-change-transform"
      :class="visible ? 'translate-x-0 duration-700 ease-out-expo' : '-translate-x-full duration-300 ease-in'"
    >
      <button
        type="button"
        class="absolute right-3 top-[max(12px,env(safe-area-inset-top))] z-10 grid size-[34px] place-items-center rounded-full text-nav-text hover:bg-g-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-300"
        aria-label="Close menu"
        @click="open = false"
      >
        <IconX :size="18" />
      </button>
      <AdminNavPanel />
    </div>
  </dialog>
</template>
