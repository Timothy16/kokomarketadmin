import type { AdminAccount } from '~/composables/useAdminUsers'

export type AdminFilter = 'all' | 'active' | 'deactivated'

export const ADMIN_FILTERS: readonly { value: AdminFilter, label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'deactivated', label: 'Deactivated' },
]

/**
 * Admin management page: the admins from the API, the filter and the Edit drawer.
 * TODO: connect API. Editing access, reset password, deactivate and resend invite have no endpoints yet,
 * so the drawer only shows the admin's access ("Coming soon").
 */
export function useAdminManagement() {
  const { list, bundles } = useAdminUsers()
  const admins = list.data

  // ——— List ———
  const filter = ref<AdminFilter>('all')
  const visibleAdmins = computed(() => admins.value.filter((admin) => {
    if (filter.value === 'active') return admin.status !== 'deactivated'
    if (filter.value === 'deactivated') return admin.status === 'deactivated'
    return true
  }))
  const countLabel = computed(() => `${visibleAdmins.value.length} ${visibleAdmins.value.length === 1 ? 'person' : 'people'}`)

  // ——— Edit drawer ———
  const drawerOpen = ref(false)
  const editing = ref<AdminAccount | null>(null)

  function openEdit(admin: AdminAccount) {
    editing.value = admin
    drawerOpen.value = true
  }

  return {
    pending: list.pending,
    error: list.error,
    refresh: list.refresh,
    modules: bundles.data,
    filter,
    visibleAdmins,
    countLabel,
    drawerOpen,
    editing,
    openEdit,
  }
}
