import type { Admin, AdminRole, ModuleId } from '~/composables/useAdmins'

export type AdminFilter = 'all' | 'active' | 'deactivated'

export const ADMIN_FILTERS: readonly { value: AdminFilter, label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'deactivated', label: 'Deactivated' },
]

/** One-time password to show after creating an admin or resetting their password. */
export interface LoginDetails {
  admin: Admin
  password: string
}

/**
 * Admin management page state: filter, Edit drawer draft, confirm dialogs and the
 * "login is ready" pop-up. Page-local (plain refs), the admin list itself lives in useAdmins.
 */
export function useAdminManagement() {
  const { admins, me, byId, saveAccess, resetPassword, setActive } = useAdmins()
  const { show: toast } = useToast()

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
  const editing = computed(() => (editingId.value ? byId(editingId.value) ?? null : null))
  const draftRole = ref<AdminRole>('team-admin')
  const draftModules = ref<ModuleId[]>([])
  const saving = ref(false)

  function openEdit(admin: Admin) {
    editingId.value = admin.id
    draftRole.value = admin.role
    // A manager has every module; if they become a Team admin, start from none.
    draftModules.value = isManager(admin.role) ? [] : [...admin.modules]
    drawerOpen.value = true
  }

  /** "Make Operations Manager" / "Make Team admin": saved only with Save changes. */
  function toggleRole() {
    draftRole.value = draftRole.value === 'team-admin' ? 'operations-manager' : 'team-admin'
  }

  async function save() {
    const admin = editing.value
    if (!admin || saving.value) return
    saving.value = true
    try {
      await saveAccess(admin.id, draftRole.value, draftModules.value)
      drawerOpen.value = false
      toast(`Changes saved for ${admin.firstName}.`)
    }
    finally {
      saving.value = false
    }
  }

  async function reactivate() {
    const admin = editing.value
    if (!admin || saving.value) return
    saving.value = true
    try {
      await setActive(admin.id, true)
      drawerOpen.value = false
      toast(`${admin.firstName} is active again.`)
    }
    finally {
      saving.value = false
    }
  }

  // ——— Confirm dialogs (reset password, deactivate) ———
  const confirmOpen = ref(false)
  const confirmKind = ref<'reset' | 'deactivate'>('reset')
  const confirming = ref(false)

  function askConfirm(kind: 'reset' | 'deactivate') {
    confirmKind.value = kind
    confirmOpen.value = true
  }

  // ——— "Login is ready" pop-up ———
  const loginOpen = ref(false)
  const login = ref<LoginDetails | null>(null)

  async function runConfirm() {
    const admin = editing.value
    if (!admin || confirming.value) return
    confirming.value = true
    try {
      if (confirmKind.value === 'reset') {
        const password = await resetPassword(admin.id)
        confirmOpen.value = false
        drawerOpen.value = false
        login.value = { admin: byId(admin.id) ?? admin, password }
        loginOpen.value = true
      }
      else {
        await setActive(admin.id, false)
        confirmOpen.value = false
        drawerOpen.value = false
        toast(`${admin.firstName} is deactivated.`)
      }
    }
    finally {
      confirming.value = false
    }
  }

  return {
    me,
    filter,
    visibleAdmins,
    countLabel,
    drawerOpen,
    editing,
    draftRole,
    draftModules,
    saving,
    openEdit,
    toggleRole,
    save,
    reactivate,
    confirmOpen,
    confirmKind,
    confirming,
    askConfirm,
    runConfirm,
    loginOpen,
    login,
  }
}
