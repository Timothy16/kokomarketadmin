import CredentialsProvider from 'next-auth/providers/credentials'
import type { JWT } from 'next-auth/jwt'
import { NuxtAuthHandler } from '#auth'
import type { AdminAuthResponse, LogInError } from '#shared/types/admin-api'

/**
 * Admin auth (NextAuth through @sidebase/nuxt-auth).
 * The Koko Market API logs in and issues the tokens. They live only in the encrypted NextAuth cookie;
 * the browser gets the admin profile, never the tokens. Access tokens last 1 hour, and every refresh
 * returns a NEW refresh token (the old one stops working), so refreshes are shared, never repeated.
 */
const config = useRuntimeConfig()
const api = (path: string) => `${config.apiBase.replace(/\/$/, '')}/api/v1/admin${path}`

/** Refresh this long before the access token expires (the browser checks the session every 5 minutes). */
const REFRESH_EARLY_SECONDS = 10 * 60
/** Keep a finished refresh for a short while, so a request still carrying the old cookie gets the same new tokens. */
const KEEP_REFRESH_MS = 60_000
const refreshes = new Map<string, Promise<AdminAuthResponse>>()

function refreshTokens(refreshToken: string) {
  let pending = refreshes.get(refreshToken)
  if (!pending) {
    pending = $fetch<AdminAuthResponse>(api('/auth/refresh'), { method: 'POST', body: { refresh_token: refreshToken } })
    pending.then(
      () => setTimeout(() => refreshes.delete(refreshToken), KEEP_REFRESH_MS),
      () => refreshes.delete(refreshToken),
    )
    refreshes.set(refreshToken, pending)
  }
  return pending
}

const fromResponse = ({ session, admin }: AdminAuthResponse) => ({
  admin,
  accessToken: session.access_token,
  refreshToken: session.refresh_token,
  expiresAt: session.expires_at,
})

function logInError(error: unknown): LogInError {
  const status = (error as { response?: { status?: number } })?.response?.status
  if (status === 400 || status === 401) return 'wrong-details'
  if (status === 403) return 'not-admin'
  return 'unavailable'
}

export default NuxtAuthHandler({
  secret: config.authSecret,
  pages: { signIn: '/login' },
  // Matches the 1-hour tokens: the cookie is renewed on every session check, so it only ends after an hour away.
  session: { strategy: 'jwt', maxAge: 60 * 60 },
  providers: [
    // @ts-expect-error The default export needs .default during SSR (sidebase docs)
    CredentialsProvider.default({
      name: 'Email and password',
      credentials: { email: { type: 'email' }, password: { type: 'password' } },
      async authorize(credentials: Record<'email' | 'password', string> | undefined) {
        try {
          const response = await $fetch<AdminAuthResponse>(api('/auth/login'), {
            method: 'POST',
            body: { email: credentials?.email?.trim(), password: credentials?.password },
          })
          return { id: response.admin.id, ...fromResponse(response) }
        }
        catch (error) {
          // The message reaches the login screen as `error`.
          throw new Error(logInError(error), { cause: error })
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }): Promise<JWT> {
      // Just logged in.
      if (user) return { sub: user.id, admin: user.admin, accessToken: user.accessToken, refreshToken: user.refreshToken, expiresAt: user.expiresAt }
      if (token.error || !token.refreshToken || !token.expiresAt) return token
      if (Date.now() / 1000 < token.expiresAt - REFRESH_EARLY_SECONDS) return token
      try {
        return { ...token, ...fromResponse(await refreshTokens(token.refreshToken)), error: undefined }
      }
      catch {
        return { ...token, error: 'RefreshAccessTokenError' }
      }
    },
    session({ session, token }) {
      return { expires: session.expires, admin: token.admin, error: token.error }
    },
  },
  events: {
    // Ends the session on the API too (the refresh token stops working).
    async signOut({ token }) {
      if (!token?.accessToken) return
      await $fetch(api('/auth/logout'), { method: 'POST', headers: { Authorization: `Bearer ${token.accessToken}` } }).catch(() => {})
    },
  },
})
