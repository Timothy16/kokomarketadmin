type ApiOptions = NonNullable<Parameters<typeof $fetch>[1]>
/** Plain signature: Nuxt's typed routes make $fetch too deep for the checker with a dynamic path. */
type Fetcher = <T>(url: string, options?: ApiOptions) => Promise<T>

const statusOf = (error: unknown) => (error as { statusCode?: number, status?: number })?.statusCode ?? (error as { status?: number })?.status

/** A message for a failed API call, for a toast or an inline error. */
export function apiErrorMessage(error: unknown) {
  const status = statusOf(error)
  if (status === 403) return 'You don\'t have permission to do this.'
  if (status === 404) return 'We couldn\'t find that. It may have been removed.'
  if (!status || status >= 500) return 'We couldn\'t reach Koko Market. Try again in a minute.'
  return 'Something went wrong. Try again.'
}

/**
 * Calls the Koko Market API through this app: api('/admin/me') → /api/v1/admin/me.
 * The server adds the admin's token. On 401 the session is refreshed once and the call repeated;
 * if that fails the admin is logged out. 403 never logs out (see apiErrorMessage).
 */
export function useApi() {
  // Forwards the session cookie during the server render.
  const request = useRequestFetch() as unknown as Fetcher
  const { getSession } = useAuth()
  const { logOut } = useAdminSession()

  return async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
    const call = () => request<T>(`/api/v1${path}`, options)
    try {
      return await call()
    }
    catch (error) {
      if (statusOf(error) !== 401 || import.meta.server) throw error
      // Checking the session refreshes the tokens on the server (see server/api/auth/[...].ts).
      const session = await getSession()
      if (!session?.admin || session.error) {
        await logOut('expired')
        throw error
      }
      return await call()
    }
  }
}
