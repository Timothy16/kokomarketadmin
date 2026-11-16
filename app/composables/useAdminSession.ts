import type { AdminProfile } from '~/types/admin-api'

export interface AdminUser {
  id: string
  email: string
  phone: string | null
  firstName: string
  lastName: string
  /** From the API, e.g. "super_admin". */
  roleKey: string
  permissions: string[]
  moduleKeys: string[]
  /** True after an Operations Manager creates or resets the account: the given password only works once. */
  mustSetPassword: boolean
}

export type LogInError = 'wrong-details' | 'not-admin' | 'unavailable'

const statusOf = (error: unknown) => (error as { statusCode?: number, status?: number })?.statusCode ?? (error as { status?: number })?.status

/**
 * The signed-in admin.
 * Supabase holds the session (cookies, refreshed on its own); the API's GET /admin/me gives the profile,
 * role and permissions. Both are available in the server render.
 */
export function useAdminSession() {
  const supabase = useSupabaseClient()
  const session = useSupabaseSession()
  const profile = useState<AdminProfile | null>('admin-profile', () => null)

  const user = computed<AdminUser | null>(() => {
    if (!session.value || !profile.value) return null
    const { id, email, phone, firstName, lastName, roleKey, permissions, moduleKeys } = profile.value
    // TODO: connect API. /admin/me does not say yet whether the password is a one-time one.
    return { id, email, phone, firstName, lastName, roleKey, permissions, moduleKeys, mustSetPassword: false }
  })

  const can = (permission: string) => !!profile.value?.permissions.includes(permission)

  /** Calls the Koko Market API (through /api/v1) with the Supabase access token. */
  async function api<T>(path: string, options: Parameters<typeof $fetch>[1] = {}) {
    const token = session.value?.access_token ?? (await supabase.auth.getSession()).data.session?.access_token
    return $fetch<T>(`/api/v1${path}`, {
      ...options,
      headers: { ...(options.headers as Record<string, string>), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    } as Parameters<typeof $fetch>[1]) as Promise<T>
  }

  /** Loads the profile. Returns an error when the account is not an admin or the API is down. */
  async function loadProfile(): Promise<LogInError | null> {
    try {
      profile.value = await api<AdminProfile>('/admin/me')
      return null
    }
    catch (error) {
      profile.value = null
      const status = statusOf(error)
      return status === 401 || status === 403 ? 'not-admin' : 'unavailable'
    }
  }

  async function logIn(email: string, password: string): Promise<{ user: AdminUser | null, error: LogInError | null }> {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error || !data.session) {
      return { user: null, error: error?.status === 400 ? 'wrong-details' : 'unavailable' }
    }
    session.value = data.session
    const profileError = await loadProfile()
    if (profileError) {
      // Signed in to Supabase but not allowed in the admin app (or the API is down): don't keep the session.
      await supabase.auth.signOut()
      session.value = null
      return { user: null, error: profileError }
    }
    return { user: user.value, error: null }
  }

  async function setPassword(newPassword: string) {
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw error
  }

  async function logOut() {
    await supabase.auth.signOut()
    session.value = null
    profile.value = null
    await navigateTo('/login')
  }

  return { user, session: readonly(session), can, api, loadProfile, logIn, setPassword, logOut }
}
