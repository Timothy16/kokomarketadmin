export interface AdminUser {
  username: string
  firstName: string
  /** True after an Operations Manager creates or resets the account: the given password only works once. */
  mustSetPassword: boolean
}

// TODO: connect API. Sample accounts until the auth API exists; any password works.
const SAMPLE_ACCOUNTS: Record<string, Omit<AdminUser, 'username'>> = {
  'kevin.otieno': { firstName: 'Kevin', mustSetPassword: true },
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/** The signed-in admin. Shared across the app with useState (SSR-safe). */
export function useAdminSession() {
  const user = useState<AdminUser | null>('admin-user', () => null)

  /** Returns the user, or null when the username or password is wrong. */
  async function logIn(username: string, password: string): Promise<AdminUser | null> {
    // TODO: connect API, e.g. $fetch('/api/admin/auth/login', { method: 'POST', body: { username, password } })
    await wait(800)
    const key = username.trim().toLowerCase()
    const account = SAMPLE_ACCOUNTS[key]
    if (!account || !password) return null
    user.value = { username: key, ...account }
    return user.value
  }

  async function setPassword(_newPassword: string) {
    // TODO: connect API, e.g. $fetch('/api/admin/auth/password', { method: 'POST', body: { password } })
    await wait(800)
    if (user.value) user.value = { ...user.value, mustSetPassword: false }
  }

  function logOut() {
    user.value = null
  }

  return { user: readonly(user), logIn, setPassword, logOut }
}
