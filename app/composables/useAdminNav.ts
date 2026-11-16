import type { ModuleId } from '~/composables/useAdmins'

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

interface NavDefinition extends Omit<AdminNavItem, 'badge'> {
  /** Module the admin needs to see this link; `manager` = Super admin / Operations Managers only. */
  access: ModuleId | 'manager' | 'everyone'
}

const GROUPS: { label?: string, items: NavDefinition[] }[] = [
  { items: [{ label: 'Overview', to: '/', icon: 'overview', access: 'everyone' }] },
  {
    label: 'Modules',
    items: [
      { label: 'Live orders', to: '/live-orders', icon: 'live-orders', access: 'live-orders' },
      { label: 'Riders & logistics', to: '/riders', icon: 'riders', access: 'manager' },
      { label: 'Customer support', to: '/customer-support', icon: 'customer-support', access: 'customer-support' },
      { label: 'Problem cases', to: '/problem-cases', icon: 'problem-cases', access: 'problem-cases' },
      { label: 'Payments & reports', to: '/payments', icon: 'payments', access: 'payments' },
      { label: 'Payouts & earnings', to: '/payouts', icon: 'payouts', access: 'payouts' },
      { label: 'Shops', to: '/shops', icon: 'vendors', access: 'vendors' },
      { label: 'Marketplace settings', to: '/marketplace-settings', icon: 'marketplace-settings', access: 'marketplace-settings' },
    ],
  },
  {
    label: 'Admin',
    items: [
      { label: 'Approvals', to: '/approvals', icon: 'approvals', access: 'manager' },
      { label: 'Admin management', to: '/admins', icon: 'admin-management', access: 'manager' },
      { label: 'Activity log', to: '/activity-log', icon: 'activity-log', access: 'manager' },
    ],
  },
]

/** Pages that are built; every other sidebar link opens a "Coming soon" placeholder. */
const BUILT = ['/', '/live-orders', '/riders', '/customer-support', '/problem-cases', '/approvals', '/admins', '/activity-log', '/payments', '/payouts', '/shops', '/marketplace-settings']

/** Placeholder pages by path segment: "riders" → "Riders & logistics". */
export const PLACEHOLDER_SECTIONS: Record<string, string> = Object.fromEntries(
  GROUPS.flatMap(group => group.items)
    .filter(item => !BUILT.includes(item.to))
    .map(item => [item.to.slice(1), item.label]),
)

/**
 * Sidebar groups for the signed-in admin: Overview plus the modules they have.
 * TODO: connect API. Pages are not blocked yet; the server will enforce access.
 */
export function useAdminNav() {
  const route = useRoute()
  const { me } = useAdmins()
  const { waiting } = useApprovals()
  const { attention } = useLiveOrders()

  const canSee = (access: NavDefinition['access']) => {
    if (access === 'everyone' || isManager(me.value.role)) return true
    return access !== 'manager' && me.value.modules.includes(access)
  }

  const badgeFor = (to: string): AdminNavItem['badge'] => {
    if (to === '/live-orders' && attention.value.length) return { count: attention.value.length, tone: 'danger', label: 'need attention' }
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
