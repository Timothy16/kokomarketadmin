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

export interface AdminModule {
  id: ModuleId
  label: string
  /** Lower-case name for sentences: "Brian can see payments and problem cases." */
  shortName: string
  description: string
  /** Only Super admin and Operations Managers get it; Team admins can't tick it. */
  managersOnly: boolean
}

export const ADMIN_MODULES: readonly AdminModule[] = [
  { id: 'live-orders', label: 'Live orders', shortName: 'live orders', description: 'Watch every order, chase shops, step in', managersOnly: false },
  { id: 'customer-support', label: 'Customer support', shortName: 'customer support', description: 'Look up customers, calls and requests', managersOnly: false },
  { id: 'problem-cases', label: 'Problem cases', shortName: 'problem cases', description: 'Customer reports and decisions', managersOnly: false },
  { id: 'payments', label: 'Payments & reports', shortName: 'payments', description: 'All payments, errors, refunds, exports', managersOnly: false },
  { id: 'payouts', label: 'Payouts & earnings', shortName: 'payouts', description: 'Shop balances and payout runs', managersOnly: false },
  { id: 'vendors', label: 'Shops', shortName: 'shops', description: 'Applications, documents, stores, menus', managersOnly: false },
  { id: 'marketplace-settings', label: 'Marketplace settings', shortName: 'marketplace settings', description: 'Super admin and Operations Managers only', managersOnly: true },
  { id: 'admin-management', label: 'Admin management', shortName: 'admin management', description: 'Super admin and Operations Managers only', managersOnly: true },
]

/** Modules a Team admin can be given (the Edit drawer lists these). */
export const TEAM_MODULES = ADMIN_MODULES.filter(module => !module.managersOnly)
export const ALL_MODULE_IDS = ADMIN_MODULES.map(module => module.id)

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

export interface NewAdmin {
  firstName: string
  lastName: string
  email: string
  phone: string
  country: Country
  role: Exclude<AdminRole, 'super-admin'>
  modules: ModuleId[]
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

/** "Live orders", "Payments & reports, Problem cases" or "All modules". */
export function accessLabel(role: AdminRole, modules: readonly ModuleId[]) {
  if (isManager(role)) return 'All modules'
  return ADMIN_MODULES.filter(module => modules.includes(module.id)).map(module => module.label).join(', ')
}

/** "kevin.otieno". TODO: connect API — the server makes the final username. */
export function makeUsername(firstName: string, lastName: string) {
  const part = (value: string) =>
    value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '')
  const first = part(firstName)
  const last = part(lastName)
  return first && last ? `${first}.${last}` : ''
}

/** 12 characters with a capital, a number and a symbol; no look-alike characters (0/O, 1/l/I). */
export function makeTemporaryPassword() {
  // TODO: connect API — the server creates the temporary password.
  const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnpqrstuvwxyz', '23456789', '!#@$%&*?']
  const all = sets.join('')
  const random = (max: number) => crypto.getRandomValues(new Uint32Array(1))[0]! % max
  const chars = sets.map(set => set[random(set.length)]!)
  while (chars.length < 12) chars.push(all[random(all.length)]!)
  for (let i = chars.length - 1; i > 0; i--) {
    const j = random(i + 1)
    ;[chars[i], chars[j]] = [chars[j]!, chars[i]!]
  }
  return chars.join('')
}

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

const TONES: AvatarTone[] = ['purple', 'blue', 'red', 'green', 'amber']
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Admin accounts: list, create, change access, reset password, deactivate.
 * State is shared with useState, so the server render and the browser agree.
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

  const byId = (id: string) => admins.value.find(admin => admin.id === id)

  function update(id: string, change: Partial<Admin>) {
    admins.value = admins.value.map(admin => (admin.id === id ? { ...admin, ...change } : admin))
  }

  /** Returns the new admin and the one-time password to share with them. */
  async function create(input: NewAdmin) {
    // TODO: connect API, e.g. $fetch('/api/admin/admins', { method: 'POST', body: input })
    await wait(700)
    const admin: Admin = {
      ...input,
      id: `a${Date.now()}`,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: input.email.trim().toLowerCase(),
      username: makeUsername(input.firstName, input.lastName),
      modules: isManager(input.role) ? [...ALL_MODULE_IDS] : input.modules,
      status: 'invited',
      lastActive: null,
      tone: TONES[admins.value.length % TONES.length]!,
    }
    admins.value = [...admins.value, admin]
    return { admin, password: makeTemporaryPassword() }
  }

  async function saveAccess(id: string, role: AdminRole, modules: ModuleId[]) {
    // TODO: connect API, e.g. $fetch(`/api/admin/admins/${id}`, { method: 'PATCH', body: { role, modules } })
    await wait(500)
    update(id, { role, modules: isManager(role) ? [...ALL_MODULE_IDS] : modules })
  }

  /** The old password stops working; the admin must set a new one on their next log in. */
  async function resetPassword(id: string) {
    // TODO: connect API, e.g. $fetch(`/api/admin/admins/${id}/reset-password`, { method: 'POST' })
    await wait(500)
    update(id, { status: 'invited' })
    return makeTemporaryPassword()
  }

  async function setActive(id: string, active: boolean) {
    // TODO: connect API, e.g. $fetch(`/api/admin/admins/${id}`, { method: 'PATCH', body: { active } })
    await wait(400)
    const admin = byId(id)
    if (!admin) return
    update(id, { status: active ? (admin.lastActive ? 'active' : 'invited') : 'deactivated' })
  }

  return { admins, me, byId, create, saveAccess, resetPassword, setActive }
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
