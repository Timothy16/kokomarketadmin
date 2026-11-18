/** GET /api/v1/admin/me */
export interface AdminProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  phone: string | null
  invitation: unknown
  /** e.g. "super_admin" */
  roleKey: string
  status: string
  version: number
  createdAt: string
  individualPermissions: string[]
  /** e.g. "payments.read", "payouts.release" */
  permissions: string[]
  /** e.g. "orders", "vendors", "payments", "support", "problem_cases", "payouts", "logistics" */
  moduleKeys: string[]
}

/** POST /api/v1/admin/auth/login and /auth/refresh */
export interface AdminAuthResponse {
  session: {
    access_token: string
    refresh_token: string
    token_type: string
    /** Seconds (3600: the access token lasts 1 hour). */
    expires_in: number
    /** Unix seconds. */
    expires_at: number
  }
  admin: AdminProfile
}

/** Why a log in or session failed. Sent from the auth server to the login screen. */
export type LogInError = 'wrong-details' | 'not-admin' | 'unavailable' | 'expired'
