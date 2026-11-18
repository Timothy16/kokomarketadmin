import type { AdminProfile } from './admin-api'

// The NextAuth cookie holds the API tokens (server only) and the admin profile.
declare module 'next-auth' {
  interface User {
    admin: AdminProfile
    accessToken: string
    refreshToken: string
    expiresAt: number
  }
  /** What the browser sees: the profile only, never the tokens. */
  interface Session {
    admin?: AdminProfile
    error?: 'RefreshAccessTokenError'
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    admin?: AdminProfile
    accessToken?: string
    refreshToken?: string
    /** Unix seconds, from the API's `expires_at`. */
    expiresAt?: number
    error?: 'RefreshAccessTokenError'
  }
}

export {}
