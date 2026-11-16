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
