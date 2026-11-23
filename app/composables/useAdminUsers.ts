import type { AdminInviteBody, AdminInviteDelivery, AdminPermissionsBody, AdminProfile, AdminRoleBody, AdminStatusBody, AdminUsersPage, PermissionBundle } from '#shared/types/admin-api'
import type { AdminRole, AvatarTone } from '~/composables/useAdmins'
import type { AdminNavIcon } from '~/composables/useAdminNav'

/**
 * `invite-sent`: waiting for them to set a password. `invite-expired`: the 1-hour link ran out.
 * `invite-revoked`: a Super admin took the invite back, so the link no longer works.
 */
export type AdminAccountStatus = 'active' | 'invite-sent' | 'invite-expired' | 'invite-revoked' | 'deactivated'

/** An admin from GET /admin/users, ready for the screens. */
export interface AdminAccount {
  id: string
  firstName: string
  lastName: string
  email: string
  role: AdminRole
  /** API module keys, e.g. "orders", "support". */
  modules: string[]
  /** Modules given to this admin personally (from individualPermissions); what …/permissions changes. */
  grantedModules: string[]
  status: AdminAccountStatus
  /** The latest invite, for Revoke invite. */
  invitationId: string | null
  createdAt: string
  tone: AvatarTone
}

export interface ModuleInfo {
  key: string
  label: string
  /** Lower-case name for sentences: "Judit can see live orders and payments." */
  shortName: string
  description: string
  icon: AdminNavIcon
}

/** How the app names the API's module keys (same names as the sidebar). */
const MODULES: Record<string, Omit<ModuleInfo, 'key'>> = {
  orders: { label: 'Live orders', shortName: 'live orders', description: 'Watch every order, chase shops, step in', icon: 'live-orders' },
  logistics: { label: 'Riders & logistics', shortName: 'riders', description: 'Riders, live deliveries and ride history', icon: 'riders' },
  support: { label: 'Customer support', shortName: 'customer support', description: 'Look up customers, calls and requests', icon: 'customer-support' },
  problem_cases: { label: 'Problem cases', shortName: 'problem cases', description: 'Customer reports and decisions', icon: 'problem-cases' },
  payments: { label: 'Payments & reports', shortName: 'payments', description: 'All payments, errors, refunds, exports', icon: 'payments' },
  payouts: { label: 'Payouts & earnings', shortName: 'payouts', description: 'Shop balances and payout runs', icon: 'payouts' },
  vendors: { label: 'Shops', shortName: 'shops', description: 'Applications, documents, stores, menus', icon: 'vendors' },
  approvals: { label: 'Approvals', shortName: 'approvals', description: 'Big actions waiting for a manager', icon: 'approvals' },
  admin_management: { label: 'Admin management', shortName: 'admin management', description: 'Invite admins and set their access', icon: 'admin-management' },
}

/** Sidebar order, so chips and cards always read the same way. */
const ORDER = Object.keys(MODULES)

export function moduleInfo(key: string): ModuleInfo {
  const known = MODULES[key]
  if (known) return { key, ...known }
  // A module the API added after this app: show its key in words.
  const label = key.replace(/_/g, ' ').replace(/^./, letter => letter.toUpperCase())
  return { key, label, shortName: label.toLowerCase(), description: '', icon: 'overview' }
}

export const sortModules = (keys: readonly string[]) =>
  [...keys].sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99))

const ROLES: Record<string, AdminRole> = { super_admin: 'super-admin', operations_manager: 'operations-manager', team_admin: 'team-admin' }
const TONES: AvatarTone[] = ['purple', 'blue', 'red', 'green', 'amber']

function statusOf(profile: AdminProfile): AdminAccountStatus {
  const invite = profile.invitation
  // Revoking an invite also sets the account to "suspended". It is still an invite (they never set a
  // password): it gets a new invite (…/reinvitations), never Reactivate (…/status).
  if (invite?.status === 'revoked' && profile.status !== 'active') return 'invite-revoked'
  if (profile.status === 'active') return 'active'
  if (profile.status === 'invited') {
    const expired = !invite || invite.status === 'expired' || new Date(invite.expiresAt).getTime() <= Date.now()
    return expired ? 'invite-expired' : 'invite-sent'
  }
  return 'deactivated'
}

/** The same avatar colour for an admin everywhere (from their id). */
export function toneFor(id: string): AvatarTone {
  const hash = [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return TONES[hash % TONES.length]!
}

export function toAccount(profile: AdminProfile): AdminAccount {
  const role = ROLES[profile.roleKey] ?? 'team-admin'
  const granted = [...new Set(profile.individualPermissions.map(permission => permission.split('.')[0]!))]
  // A pending Team admin has no moduleKeys yet; what they were given is in individualPermissions.
  const modules = profile.moduleKeys.length ? profile.moduleKeys : granted
  return {
    id: profile.id,
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    role,
    modules: sortModules(modules),
    grantedModules: sortModules(granted),
    status: statusOf(profile),
    invitationId: profile.invitation?.id ?? null,
    createdAt: profile.createdAt,
    tone: toneFor(profile.id),
  }
}

/** "Invite sent" errors from the API, in words for the form. */
export type InviteError = 'email-taken' | 'invalid' | 'unavailable' | 'forbidden'

/** Why changing an admin's status or role failed. `conflict`: someone changed them at the same time. */
export type AdminUpdateError = 'forbidden' | 'not-found' | 'conflict' | 'invalid' | 'unavailable'

function updateError(error: unknown): AdminUpdateError {
  const status = (error as { statusCode?: number })?.statusCode
  if (status === 403) return 'forbidden'
  if (status === 404) return 'not-found'
  if (status === 409) return 'conflict'
  if (status === 400 || status === 422) return 'invalid'
  return 'unavailable'
}

/**
 * Admin accounts from the API: the list, the modules a Team admin can get, and invites.
 * Only admins with admin_management (the Super admin) can open these screens.
 */
export function useAdminUsers() {
  const api = useApi()

  const list = useAsyncData('admin-users', async () => {
    const items: AdminProfile[] = []
    let cursor: string | null = null
    // Every page; the cursor guard stops a loop if the API ever repeats one.
    const seen = new Set<string>()
    do {
      const page: AdminUsersPage = await api<AdminUsersPage>('/admin/users', { query: { limit: 100, ...(cursor ? { cursor } : {}) } })
      items.push(...page.items)
      cursor = page.nextCursor && !seen.has(page.nextCursor) ? page.nextCursor : null
      if (cursor) seen.add(cursor)
    } while (cursor)
    return items.map(toAccount)
  }, { default: () => [] as AdminAccount[], lazy: true })

  const bundles = useAsyncData('permission-bundles', async () => {
    const result = await api<PermissionBundle[]>('/admin/permission-bundles')
    return sortModules(result.map(bundle => bundle.key)).map(moduleInfo)
  }, { default: () => [] as ModuleInfo[], lazy: true })

  async function invite(body: AdminInviteBody): Promise<{ ok: true } | { ok: false, error: InviteError }> {
    try {
      await api('/admin/invitations', { method: 'POST', body })
      // The list shows them as "Invite sent" next time it opens.
      clearNuxtData('admin-users')
      return { ok: true }
    }
    catch (error) {
      const status = (error as { statusCode?: number })?.statusCode
      if (status === 409) return { ok: false, error: 'email-taken' }
      if (status === 400 || status === 422) return { ok: false, error: 'invalid' }
      if (status === 403) return { ok: false, error: 'forbidden' }
      return { ok: false, error: 'unavailable' }
    }
  }

  /** Runs a PATCH (or POST), then reloads the list so the table and drawer show the change. */
  async function update<T = unknown>(path: string, body?: AdminStatusBody | AdminRoleBody | AdminPermissionsBody, method: 'PATCH' | 'POST' = 'PATCH'): Promise<{ ok: true, data: T } | { ok: false, error: AdminUpdateError }> {
    let data: T
    try {
      data = await api<T>(path, { method, body })
    }
    catch (error) {
      return { ok: false, error: updateError(error) }
    }
    await list.refresh()
    return { ok: true, data }
  }

  /** PATCH /admin/users/:id/status. `suspended` = "Deactivated" here: they can't log in. */
  const setStatus = (id: string, body: AdminStatusBody) => update(`/admin/users/${encodeURIComponent(id)}/status`, body)

  /** PATCH /admin/users/:id/role */
  const setRole = (id: string, body: AdminRoleBody) => update(`/admin/users/${encodeURIComponent(id)}/role`, body)

  /** PATCH /admin/users/:id/permissions: grant and revoke modules for a Team admin. */
  const setModules = (id: string, body: AdminPermissionsBody) => update(`/admin/users/${encodeURIComponent(id)}/permissions`, body)

  /** POST /admin/invitations/:invitationId/revoke: the link in a pending invite stops working. */
  const revokeInvite = (invitationId: string) => update(`/admin/invitations/${encodeURIComponent(invitationId)}/revoke`, undefined, 'POST')

  /**
   * Resend invite. An expired invite is emailed again (POST …/delivery-attempts); a revoked one gets a
   * new invite (POST …/reinvitations, only for admins who never set a password).
   * A pending invite (still within its hour) has no resend.
   */
  function resendInvite(admin: Pick<AdminAccount, 'status' | 'invitationId'>) {
    const id = encodeURIComponent(admin.invitationId ?? '')
    const action = admin.status === 'invite-revoked' ? 'reinvitations' : 'delivery-attempts'
    return update<AdminInviteDelivery>(`/admin/invitations/${id}/${action}`, undefined, 'POST')
  }

  return { list, bundles, invite, setStatus, setRole, setModules, revokeInvite, resendInvite }
}
