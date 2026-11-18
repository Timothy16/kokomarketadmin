import type { AdminRole } from '~/composables/useAdmins'
import type { AdminAccount, AdminUpdateError } from '~/composables/useAdminUsers'

export type AdminFilter = 'all' | 'active' | 'deactivated'

export const ADMIN_FILTERS: readonly { value: AdminFilter, label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'deactivated', label: 'Deactivated' },
]

const UPDATE_ERRORS: Record<AdminUpdateError, string> = {
  'forbidden': 'You don\'t have permission to change admins.',
  'not-found': 'We couldn\'t find this admin. Refresh the page and try again.',
  'conflict': 'Someone else just changed this admin. Open them again to see the latest.',
  'invalid': 'Koko Market didn\'t accept this change.',
  'unavailable': 'We couldn\'t reach Koko Market. Try again in a minute.',
}

/** Sent with PATCH …/status when reactivating (only Deactivate asks for a reason). */
const REACTIVATE_REASON = 'Reactivated from Admin management'

/**
 * Admin management page: the admins from the API, the filter and the Edit drawer.
 * Connected: deactivate / reactivate (PATCH …/status) and the role (PATCH …/role, saved with Save changes).
 * TODO: connect API. Modules, reset password and resend invite have no endpoints yet ("Coming soon").
 */
export function useAdminManagement() {
  const { list, bundles, setStatus, setRole } = useAdminUsers()
  const { user: me } = useAdminSession()
  const { show: toast } = useToast()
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
  const editingId = ref<string | null>(null)
  // From the list, so the drawer shows the change after the list reloads.
  const editing = computed(() => admins.value.find(admin => admin.id === editingId.value) ?? null)
  const draftRole = ref<AdminRole>('team-admin')
  const saving = ref(false)

  /** No one changes their own role or status, and the Super admin's stays as it is. */
  const canChange = computed(() => !!editing.value && editing.value.id !== me.value?.id && editing.value.role !== 'super-admin')

  function openEdit(admin: AdminAccount) {
    editingId.value = admin.id
    draftRole.value = admin.role
    drawerOpen.value = true
  }

  /** "Make Operations Manager" / "Make Team admin": saved only with Save changes. */
  function toggleRole() {
    draftRole.value = draftRole.value === 'team-admin' ? 'operations-manager' : 'team-admin'
  }

  const roleChanged = computed(() => !!editing.value && draftRole.value !== editing.value.role)

  async function save() {
    const admin = editing.value
    if (!admin || saving.value || !roleChanged.value || !canChange.value) return
    saving.value = true
    try {
      const roleKey = draftRole.value === 'operations-manager' ? 'operations_manager' : 'team_admin'
      const result = await setRole(admin.id, { roleKey })
      if (!result.ok) return toast(UPDATE_ERRORS[result.error])
      drawerOpen.value = false
      toast(`${admin.firstName} is now ${roleKey === 'operations_manager' ? 'an Operations Manager' : 'a Team admin'}.`)
    }
    finally {
      saving.value = false
    }
  }

  async function reactivate() {
    const admin = editing.value
    if (!admin || saving.value || !canChange.value) return
    saving.value = true
    try {
      const result = await setStatus(admin.id, { status: 'active', reason: REACTIVATE_REASON })
      if (!result.ok) return toast(UPDATE_ERRORS[result.error])
      drawerOpen.value = false
      toast(`${admin.firstName} is active again.`)
    }
    finally {
      saving.value = false
    }
  }

  // ——— "Deactivate Brian?" ———
  const confirmOpen = ref(false)
  const confirming = ref(false)
  /** Shown in the confirm, which stays open so the reason isn't lost. */
  const confirmError = ref('')
  watch(confirmOpen, () => {
    confirmError.value = ''
  })

  /** `reason`: what the Super admin typed in the confirm. */
  async function deactivate(reason: string) {
    const admin = editing.value
    if (!admin || confirming.value || !canChange.value) return
    confirming.value = true
    confirmError.value = ''
    try {
      const result = await setStatus(admin.id, { status: 'suspended', reason })
      if (!result.ok) {
        confirmError.value = UPDATE_ERRORS[result.error]
        return
      }
      confirmOpen.value = false
      drawerOpen.value = false
      toast(`${admin.firstName} is deactivated.`)
    }
    finally {
      confirming.value = false
    }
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
    draftRole,
    roleChanged,
    canChange,
    saving,
    openEdit,
    toggleRole,
    save,
    reactivate,
    confirmOpen,
    confirming,
    confirmError,
    deactivate,
  }
}
