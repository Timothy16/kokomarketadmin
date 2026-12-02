export type AdminNavIcon
  = | 'overview' | 'live-orders' | 'riders' | 'customer-support' | 'problem-cases' | 'payments'
    | 'payouts' | 'vendors' | 'marketplace-settings' | 'approvals' | 'admin-management' | 'activity-log'

export interface AdminNavItem {
  label: string
  to: string
  icon: AdminNavIcon
  /** Count badge: red for new orders, amber for approvals waiting. */
  badge?: { count: number, tone: 'danger' | 'warning', label: string }
}

export interface AdminNavGroup {
  /** "Modules" / "Admin"; the first group has no label. */
  label?: string
  items: AdminNavItem[]
}

/**
 * What an admin needs to see a link or open its pages: an API module key ("payouts"),
 * a permission (contains a dot: "marketplace.settings.update"), `managers` (Super admin and
 * Operations Managers), or `everyone`.
 */
export type NavAccess = string

interface NavDefinition extends Omit<AdminNavItem, 'badge'> {
  access: NavAccess
}

const GROUPS: { label?: string, items: NavDefinition[] }[] = [
  { items: [{ label: 'Overview', to: '/', icon: 'overview', access: 'managers' }] },
  {
    label: 'Modules',
    items: [
      { label: 'Live orders', to: '/live-orders', icon: 'live-orders', access: 'orders' },
      { label: 'Riders & logistics', to: '/riders', icon: 'riders', access: 'logistics' },
      { label: 'Customer support', to: '/customer-support', icon: 'customer-support', access: 'support' },
      { label: 'Problem cases', to: '/problem-cases', icon: 'problem-cases', access: 'problem_cases' },
      { label: 'Payments & reports', to: '/payments', icon: 'payments', access: 'payments' },
      { label: 'Payouts & earnings', to: '/payouts', icon: 'payouts', access: 'payouts' },
      { label: 'Shops', to: '/shops', icon: 'vendors', access: 'vendors' },
      { label: 'Marketplace settings', to: '/marketplace-settings', icon: 'marketplace-settings', access: 'marketplace.settings.update' },
    ],
  },
  {
    label: 'Admin',
    items: [
      { label: 'Approvals', to: '/approvals', icon: 'approvals', access: 'approvals' },
      { label: 'Admin management', to: '/admins', icon: 'admin-management', access: 'admin_management' },
      { label: 'Activity log', to: '/activity-log', icon: 'activity-log', access: 'admin_management' },
    ],
  },
]

// TODO: connect API. Marketplace settings and Activity log have no module key yet: a permission and admin_management for now.

/** The access rule for a path ("/payouts/run" → "payouts"), or undefined for pages outside the sidebar. */
export function navAccessFor(path: string): NavAccess | undefined {
  const item = GROUPS.flatMap(group => group.items)
    .filter(item => path === item.to || (item.to !== '/' && path.startsWith(`${item.to}/`)))
    .sort((a, b) => b.to.length - a.to.length)[0]
  return item?.access
}

/** Pages that are built; every other sidebar link opens a "Coming soon" placeholder. */
const BUILT = ['/', '/live-orders', '/riders', '/customer-support', '/problem-cases', '/approvals', '/admins', '/activity-log', '/payments', '/payouts', '/shops', '/marketplace-settings']

/** Placeholder pages by path segment: "riders" → "Riders & logistics". */
export const PLACEHOLDER_SECTIONS: Record<string, string> = Object.fromEntries(
  GROUPS.flatMap(group => group.items)
    .filter(item => !BUILT.includes(item.to))
    .map(item => [item.to.slice(1), item.label]),
)

export interface AccessCheck {
  can: (permission: string) => boolean
  hasModule: (key: string) => boolean
  isManager: boolean
}

/** True when the admin may see a link / open its pages. */
export function canAccess(access: NavAccess, admin: AccessCheck) {
  if (access === 'everyone') return true
  if (access === 'managers') return admin.isManager
  return access.includes('.') ? admin.can(access) : admin.hasModule(access)
}

/** Shown to an admin who can't open any page (a Team admin with no modules). */
export const NO_ACCESS_PATH = '/no-access'

/** Where an admin starts: Overview for managers, else the first sidebar page they can open. */
export function homePathFor(admin: AccessCheck) {
  const first = GROUPS.flatMap(group => group.items).find(item => canAccess(item.access, admin))
  return first?.to ?? NO_ACCESS_PATH
}

/** The signed-in admin's start page (see homePathFor). */
export function useHomePath() {
  const { can, hasModule, isManager } = useAdminSession()
  return computed(() => homePathFor({ can, hasModule, isManager: isManager.value }))
}

/**
 * Sidebar groups for the signed-in admin: Overview (managers only) plus the modules they have.
 */
export function useAdminNav() {
  const route = useRoute()
  const { can, hasModule, isManager } = useAdminSession()
  const { waiting } = useApprovals()
  const { attentionCount } = useLiveOrders()

  const canSee = (access: NavAccess) => canAccess(access, { can, hasModule, isManager: isManager.value })

  const badgeFor = (to: string): AdminNavItem['badge'] => {
    if (to === '/live-orders' && attentionCount.value) return { count: attentionCount.value, tone: 'danger', label: 'need attention' }
    if (to === '/approvals' && waiting.value.length) return { count: waiting.value.length, tone: 'warning', label: 'waiting' }
    return undefined
  }

  const groups = computed<AdminNavGroup[]>(() => GROUPS
    .map(group => ({
      label: group.label,
      items: group.items
        .filter(item => canSee(item.access))
        .map(({ access: _access, ...item }) => ({ ...item, badge: badgeFor(item.to) })),
    }))
    .filter(group => group.items.length))

  const isActive = (to: string) => (to === '/' ? route.path === '/' : route.path === to || route.path.startsWith(`${to}/`))
  return { groups, isActive }
}

/**
 * Top-bar title from the page's `definePageMeta({ adminTitle })`.
 * Read from route meta (not page setup) so the server renders it before the page.
 */
export function useAdminTitle() {
  const route = useRoute()
  return computed(() => {
    const title = route.meta.adminTitle
    return typeof title === 'function' ? title() : title ?? ''
  })
}
