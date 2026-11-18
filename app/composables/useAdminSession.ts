import type { LogInError } from '#shared/types/admin-api'

export interface AdminUser {
  id: string
  email: string
  phone: string | null
  firstName: string
  lastName: string
  /** From the API, e.g. "super_admin". */
  roleKey: string
  permissions: string[]
  /** API module keys, e.g. "orders", "payouts", "admin_management". */
  moduleKeys: string[]
}

/** API roles that see every module and Overview. */
const MANAGER_ROLES = ['super_admin', 'operations_manager']

/**
 * The signed-in admin, from the NextAuth session (server/api/auth/[...].ts).
 * The profile comes from the API at log in and is renewed with every token refresh.
 */
export function useAdminSession() {
  const { data, status, signIn, signOut } = useAuth()

  const user = computed<AdminUser | null>(() => {
    const admin = data.value?.admin
    if (status.value !== 'authenticated' || !admin || data.value?.error) return null
    const { id, email, phone, firstName, lastName, roleKey, permissions, moduleKeys } = admin
    return { id, email, phone, firstName, lastName, roleKey, permissions, moduleKeys }
  })

  /** e.g. can('payouts.release') */
  const can = (permission: string) => !!user.value?.permissions.includes(permission)
  /** e.g. hasModule('payouts') */
  const hasModule = (moduleKey: string) => !!user.value?.moduleKeys.includes(moduleKey)
  /** Super admin and Operations Managers (they see Overview). */
  const isManager = computed(() => MANAGER_ROLES.includes(user.value?.roleKey ?? ''))

  async function logIn(email: string, password: string): Promise<{ user: AdminUser | null, error: LogInError | null }> {
    try {
      const result = await signIn('credentials', { email: email.trim(), password, redirect: false })
      if (result?.error) {
        const known: LogInError[] = ['wrong-details', 'not-admin', 'unavailable']
        return { user: null, error: known.includes(result.error as LogInError) ? result.error as LogInError : 'wrong-details' }
      }
      return { user: user.value, error: user.value ? null : 'unavailable' }
    }
    catch {
      return { user: null, error: 'unavailable' }
    }
  }

  /** Ends the session here and on the API, then shows the login screen. */
  async function logOut(reason?: Extract<LogInError, 'expired'>) {
    await signOut({ callbackUrl: reason ? `/login?reason=${reason}` : '/login' })
  }

  return { user, status, can, hasModule, isManager, logIn, logOut }
}
