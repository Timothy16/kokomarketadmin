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
 * Connected: deactivate / reactivate (PATCH …/status), and the role (PATCH …/role) and a Team admin's
 * modules (PATCH …/permissions), both saved with Save changes.
 * Revoke invite (POST /admin/invitations/:id/revoke) for a pending invite, and Resend invite
 * (…/delivery-attempts for an expired invite, …/reinvitations for a revoked one; none while pending).
 * TODO: connect API. Reset password has no endpoint yet ("Coming soon").
 */
export function useAdminManagement() {
  const { list, bundles, setStatus, setRole, setModules, revokeInvite, resendInvite } = useAdminUsers()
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
  /** A Team admin's modules as ticked here, not saved yet. */
  const draftModules = ref<string[]>([])
  const saving = ref(false)

  /** No one changes their own role or status, and the Super admin's stays as it is. */
  const canChange = computed(() => !!editing.value && editing.value.id !== me.value?.id && editing.value.role !== 'super-admin')

  function openEdit(admin: AdminAccount) {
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

  const roleChanged = computed(() => !!editing.value && draftRole.value !== editing.value.role)

  /** Modules to grant and revoke, compared with what the admin was given. Managers have every module. */
  const moduleChanges = computed(() => {
    const admin = editing.value
    if (!admin || draftRole.value !== 'team-admin') return { grantModuleKeys: [], revokeModuleKeys: [] }
    return {
      grantModuleKeys: draftModules.value.filter(key => !admin.grantedModules.includes(key)),
      revokeModuleKeys: admin.grantedModules.filter(key => !draftModules.value.includes(key)),
    }
  })
  const modulesChanged = computed(() => !!(moduleChanges.value.grantModuleKeys.length || moduleChanges.value.revokeModuleKeys.length))
  const changed = computed(() => roleChanged.value || modulesChanged.value)

  /** Save changes: the role first (PATCH …/role), then a Team admin's modules (PATCH …/permissions). */
  async function save() {
    const admin = editing.value
    if (!admin || saving.value || !changed.value || !canChange.value) return
    saving.value = true
    try {
      const roleKey = draftRole.value === 'operations-manager' ? 'operations_manager' : 'team_admin'
      // Read before saving: the list reloads after each call.
      const changes = moduleChanges.value
      const newRoleSaved = roleChanged.value
      if (newRoleSaved) {
        const result = await setRole(admin.id, { roleKey })
        if (!result.ok) return toast(UPDATE_ERRORS[result.error])
      }
      if (changes.grantModuleKeys.length || changes.revokeModuleKeys.length) {
        const result = await setModules(admin.id, changes)
        // The role is saved by now; the drawer stays open on the modules so they can try again.
        if (!result.ok) return toast(UPDATE_ERRORS[result.error])
      }
      drawerOpen.value = false
      const newRole = roleKey === 'operations_manager' ? 'an Operations Manager' : 'a Team admin'
      toast(newRoleSaved ? `${admin.firstName} is now ${newRole}.` : `Changes saved for ${admin.firstName}.`)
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

  // ——— "Revoke Brian's invite?" ———
  const revokeOpen = ref(false)
  const revoking = ref(false)
  /** Shown in the confirm, which stays open so they can try again. */
  const revokeError = ref('')
  watch(revokeOpen, () => {
    revokeError.value = ''
  })

  async function revoke() {
    const admin = editing.value
    if (!admin?.invitationId || revoking.value || !canChange.value) return
    revoking.value = true
    revokeError.value = ''
    try {
      const result = await revokeInvite(admin.invitationId)
      if (!result.ok) {
        // 404/409: the invite was accepted, expired or revoked meanwhile.
        revokeError.value = result.error === 'not-found' || result.error === 'conflict'
          ? `This invite can't be revoked any more. Close this and open ${admin.firstName} again.`
          : UPDATE_ERRORS[result.error]
        return
      }
      revokeOpen.value = false
      drawerOpen.value = false
      toast(`${admin.firstName}'s invite is revoked. The link no longer works.`)
    }
    finally {
      revoking.value = false
    }
  }

  // ——— Resend invite ———
  const resending = ref(false)

  async function resend() {
    const admin = editing.value
    if (!admin?.invitationId || resending.value || !canChange.value) return
    if (admin.status !== 'invite-expired' && admin.status !== 'invite-revoked') return
    resending.value = true
    try {
      const result = await resendInvite(admin)
      if (!result.ok) {
        // 409: they set a password meanwhile, or the invite can't be sent again.
        return toast(result.error === 'conflict' || result.error === 'not-found'
          ? `This invite can't be sent again. Close this and open ${admin.firstName} again.`
          : UPDATE_ERRORS[result.error])
      }
      if (result.data.deliveryState === 'failed') {
        // The invite is renewed, only the email didn't go out: Resend invite tries the email again.
        return toast(`We couldn't email ${admin.email}. Try Resend invite again in a minute.`)
      }
      toast(`Invite sent again to ${admin.email}. The link works for 1 hour.`)
    }
    finally {
      resending.value = false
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
    draftModules,
    changed,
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
    revokeOpen,
    revoking,
    revokeError,
    revoke,
    resending,
    resend,
  }
}
