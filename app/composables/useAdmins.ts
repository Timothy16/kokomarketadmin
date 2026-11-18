import type { Country } from '~/types/domain'
import { NAIROBI_TIME_ZONE } from '~/utils/format'

export type AdminRole = 'super-admin' | 'operations-manager' | 'team-admin'
/** `invited` = created or reset, the one-time password not used yet ("Hasn't logged in"). */
export type AdminStatus = 'active' | 'invited' | 'deactivated'
export type AvatarTone = 'purple' | 'blue' | 'red' | 'green' | 'amber'

export type ModuleId
  = | 'live-orders'
    | 'customer-support'
    | 'problem-cases'
    | 'payments'
    | 'payouts'
    | 'vendors'
    | 'marketplace-settings'
    | 'admin-management'

/** Sample-data modules (the API's module keys live in useAdminUsers). */
export const ALL_MODULE_IDS: ModuleId[] = ['live-orders', 'customer-support', 'problem-cases', 'payments', 'payouts', 'vendors', 'marketplace-settings', 'admin-management']

export const ROLE_LABELS: Record<AdminRole, string> = {
  'super-admin': 'Super admin',
  'operations-manager': 'Operations Manager',
  'team-admin': 'Team admin',
}

export interface Admin {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string
  phone: string
  country: Country
  role: AdminRole
  /** Team admins only; managers always have every module. */
  modules: ModuleId[]
  status: AdminStatus
  /** ISO time, or null if they have never logged in. */
  lastActive: string | null
  avatar?: string
  tone: AvatarTone
}

/** API role keys ("super_admin") to the app's roles. Anything else is a Team admin. */
const ROLE_FROM_API: Record<string, AdminRole> = { super_admin: 'super-admin', operations_manager: 'operations-manager' }
/** API module keys to the app's modules. */
const MODULE_FROM_API: Record<string, ModuleId> = {
  orders: 'live-orders',
  support: 'customer-support',
  problem_cases: 'problem-cases',
  payments: 'payments',
  payouts: 'payouts',
  vendors: 'vendors',
}

export const fullName = (admin: Pick<Admin, 'firstName' | 'lastName'>) => `${admin.firstName} ${admin.lastName}`
export const isManager = (role: AdminRole) => role !== 'team-admin'

// ——— Sample data ———

/** ISO time for today (or `daysAgo`) at hh:mm in Nairobi. */
function nairobiTime(hour: number, minute: number, daysAgo = 0) {
  const day = new Date(Date.now() - daysAgo * 86_400_000).toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })
  const pad = (n: number) => String(n).padStart(2, '0')
  const time = new Date(`${day}T${pad(hour)}:${pad(minute)}:00+03:00`)
  // Early in the Nairobi morning, "today at 9:12" is still ahead: use the day before.
  if (time.getTime() > Date.now()) time.setTime(time.getTime() - 86_400_000)
  return time.toISOString()
}

function sampleAdmins(): Admin[] {
  const year = new Date().getFullYear()
  const base = { country: 'Kenya' as const, phone: '', modules: [] as ModuleId[] }
  return [
    { ...base, id: 'a1', firstName: 'Martin', lastName: 'Koko', username: 'martin.koko', email: 'martin.koko@kokosend.com', role: 'super-admin', modules: [...ALL_MODULE_IDS], status: 'active', lastActive: nairobiTime(9, 12), avatar: '/images/demo/avatar-martin-koko.jpg', tone: 'amber' },
    { ...base, id: 'a2', firstName: 'James', lastName: 'Oyewale', username: 'james.oyewale', email: 'james.oyewale@kokosend.com', role: 'operations-manager', modules: [...ALL_MODULE_IDS], status: 'active', lastActive: new Date().toISOString(), avatar: '/images/demo/avatar-james-oyewale.jpg', tone: 'green' },
    { ...base, id: 'a3', firstName: 'Faith', lastName: 'Wanjiru', username: 'faith.wanjiru', email: 'faith.wanjiru@kokosend.com', role: 'team-admin', modules: ['payouts'], status: 'active', lastActive: nairobiTime(8, 40), tone: 'purple' },
    { ...base, id: 'a4', firstName: 'Brian', lastName: 'Mutua', username: 'brian.mutua', email: 'brian.mutua@kokosend.com', role: 'team-admin', modules: ['payments', 'problem-cases'], status: 'active', lastActive: nairobiTime(16, 5, 1), tone: 'blue' },
    { ...base, id: 'a5', firstName: 'Achieng', lastName: 'Odhiambo', username: 'achieng.odhiambo', email: 'achieng.odhiambo@kokosend.com', role: 'team-admin', modules: ['customer-support', 'problem-cases'], status: 'active', lastActive: nairobiTime(9, 30), tone: 'red' },
    { ...base, id: 'a6', firstName: 'Kevin', lastName: 'Otieno', username: 'kevin.otieno', email: 'kevin.otieno@kokosend.com', role: 'team-admin', modules: ['live-orders'], status: 'invited', lastActive: null, avatar: '/images/demo/avatar-kevin-otieno.jpg', tone: 'green' },
    { ...base, id: 'a7', firstName: 'Peter', lastName: 'Kamau', username: 'peter.kamau', email: 'peter.kamau@kokosend.com', role: 'team-admin', modules: ['live-orders', 'vendors'], status: 'deactivated', lastActive: new Date(`${year}-10-12T11:20:00+03:00`).toISOString(), tone: 'purple' },
  ]
}

/**
 * The signed-in admin (`me`) and the sample team that other screens still use for names
 * ("Asked by Brian Mutua"). Admin management itself uses the API (useAdminUsers).
 */
export function useAdmins() {
  // TODO: connect API. Sample admins from the design.
  const admins = useState<Admin[]>('admins', sampleAdmins)
  const { user } = useAdminSession()

  /** The signed-in admin, from GET /admin/me. */
  const me = computed<Admin>(() => {
    const signedIn = user.value
    // Only before log in (the middleware keeps signed-out admins on /login).
    if (!signedIn) return admins.value[1]!
    return {
      id: signedIn.id,
      firstName: signedIn.firstName,
      lastName: signedIn.lastName,
      username: signedIn.email.split('@')[0]!,
      email: signedIn.email,
      phone: signedIn.phone ?? '',
      country: 'Kenya',
      role: ROLE_FROM_API[signedIn.roleKey] ?? 'team-admin',
      modules: signedIn.moduleKeys.map(key => MODULE_FROM_API[key]).filter((id): id is ModuleId => !!id),
      status: 'active',
      lastActive: new Date().toISOString(),
      tone: 'green',
    }
  })

  return { admins, me }
}

/** "Now", "Today, 9:12 AM", "Yesterday", "12 Oct" or "—", in Nairobi time. */
export function formatLastActive(iso: string | null, now = new Date()) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (now.getTime() - date.getTime() < 2 * 60_000) return 'Now'
  const day = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })
  const yesterday = new Date(now.getTime() - 86_400_000)
  if (day(date) === day(now)) {
    return `Today, ${date.toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })}`
  }
  if (day(date) === day(yesterday)) return 'Yesterday'
  return date.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })
}

/** Find an admin by username, e.g. "Asked by Brian Mutua". */
export function useAdminLookup() {
  const { admins } = useAdmins()
  return { byUsername: (username: string) => admins.value.find(admin => admin.username === username) }
}
