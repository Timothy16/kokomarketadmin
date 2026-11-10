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

// TODO: connect API. Badge counts are sample numbers from the design.
const GROUPS: AdminNavGroup[] = [
  { items: [{ label: 'Overview', to: '/', icon: 'overview' }] },
  {
    label: 'Modules',
    items: [
      { label: 'Live orders', to: '/live-orders', icon: 'live-orders', badge: { count: 3, tone: 'danger', label: 'new' } },
      { label: 'Riders & logistics', to: '/riders', icon: 'riders' },
      { label: 'Customer support', to: '/customer-support', icon: 'customer-support' },
      { label: 'Problem cases', to: '/problem-cases', icon: 'problem-cases' },
      { label: 'Payments & reports', to: '/payments', icon: 'payments' },
      { label: 'Payouts & earnings', to: '/payouts', icon: 'payouts' },
      { label: 'Vendors', to: '/vendors', icon: 'vendors' },
      { label: 'Marketplace settings', to: '/marketplace-settings', icon: 'marketplace-settings' },
    ],
  },
  {
    label: 'Admin',
    items: [
      { label: 'Approvals', to: '/approvals', icon: 'approvals', badge: { count: 4, tone: 'warning', label: 'waiting' } },
      { label: 'Admin management', to: '/admins', icon: 'admin-management' },
      { label: 'Activity log', to: '/activity-log', icon: 'activity-log' },
    ],
  },
]

const ALL_ITEMS = GROUPS.flatMap(group => group.items)

/** Pages that exist only as "Coming soon" placeholders, by path segment: "live-orders" → "Live orders". */
export const PLACEHOLDER_SECTIONS: Record<string, string> = Object.fromEntries(
  ALL_ITEMS.filter(item => item.to !== '/' && item.to !== '/admins').map(item => [item.to.slice(1), item.label]),
)

export function useAdminNav() {
  const route = useRoute()
  const isActive = (to: string) => (to === '/' ? route.path === '/' : route.path === to || route.path.startsWith(`${to}/`))
  return { groups: GROUPS, isActive }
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
