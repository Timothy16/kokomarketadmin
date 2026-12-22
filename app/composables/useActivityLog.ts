import type { ActivityLogPage } from '#shared/types/admin-api'
import type { AvatarTone } from '~/composables/useAdmins'

export type ActivityRange = 'all' | 'today' | 'yesterday' | '7d' | '30d'

export interface FilterOption<T extends string = string> {
  value: T
  label: string
}

/** One row of the Activity log, ready for the table. */
export interface ActivityEntry {
  id: string
  /** "Today, 9:41 AM", "18 Nov, 10:38 PM" (Nairobi time) */
  time: string
  createdAt: string
  actorName: string
  actorTone: AvatarTone
  /** "Admin management" */
  module: string
  /** The API's summary: "Changed an admin role" */
  summary: string
}

export const ACTIVITY_RANGES: readonly FilterOption<ActivityRange>[] = [
  { value: 'all', label: 'All time' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
]

/** The modules the API logs today (its `module` filter). */
const MODULE_KEYS = ['orders', 'vendors', 'approvals', 'marketplace_settings', 'admin_management']

/** The API's actions (its `action` filter), in words. */
const ACTIONS: Record<string, string> = {
  'admin.bootstrap': 'First admin set up',
  'admin.invited': 'Invited an admin',
  'admin.reinvited': 'Invited an admin again',
  'admin.invitation.resent': 'Resent an invite',
  'admin.invitation.delivery': 'Invite email result',
  'admin.invitation.reconciled': 'Invite checked',
  'admin.invitation.revoked': 'Revoked an invite',
  'admin.invitation.accepted': 'Accepted an invite',
  'admin.permissions.updated': 'Changed modules',
  'admins.roles.assign': 'Changed a role',
  'admins.status.update': 'Changed account status',
  'shop_application.document_reviewed': 'Reviewed a shop document',
  'shop_application.decided': 'Decided a shop application',
  'shop.added': 'Shop added for review',
  'shop.went_live': 'Shop went live',
  'shop.renamed': 'Shop renamed',
  'shop.payout_frequency_changed': 'Shop payout timing changed',
  'order.expired': 'Order not accepted in time',
  'order.declined': 'Order declined',
  'order.changed': 'Order changed',
  'delivery_pricing.updated': 'Delivery pricing saved',
  'category.catalog_kind_changed': 'Category type changed',
  'menu_starter_sections.created': 'Starter menu categories added',
}

const PAGE_SIZE = 25
const DAY = 86_400_000
/** Nairobi is UTC+3 all year (no daylight saving). */
const NAIROBI_OFFSET = 3 * 3_600_000

/** `from` (inclusive) and `to` (exclusive) for a range, counted in Nairobi days. */
function rangeBounds(range: ActivityRange, now = Date.now()): { from?: string, to?: string } {
  if (range === 'all') return {}
  const today = Math.floor((now + NAIROBI_OFFSET) / DAY) * DAY - NAIROBI_OFFSET
  const iso = (time: number) => new Date(time).toISOString()
  if (range === 'today') return { from: iso(today) }
  if (range === 'yesterday') return { from: iso(today - DAY), to: iso(today) }
  return { from: iso(today - (range === '7d' ? 6 : 29) * DAY) }
}

/**
 * Activity log (GET /admin/activity-log): filters (date, admin, module, action), Next / Previous page
 * (the API's cursor; a cursor works only with the filters it came from, so a new filter starts at page 1).
 * TODO: connect API. Export CSV has no endpoint yet ("Coming soon").
 */
export function useActivityLog() {
  const api = useApi()
  const { list: admins } = useAdminUsers()

  const filters = reactive({ range: 'all' as ActivityRange, actorId: '', module: '', action: '' })
  /** Cursors of the pages before this one; empty on page 1. */
  const cursors = ref<string[]>([])

  // Sync, so the filter and the reset reach the request together (one request, from page 1).
  watch(filters, () => {
    cursors.value = []
  }, { flush: 'sync' })

  const query = computed(() => {
    const { from, to } = rangeBounds(filters.range)
    return {
      limit: PAGE_SIZE,
      cursor: cursors.value.at(-1),
      actorId: filters.actorId || undefined,
      module: filters.module || undefined,
      action: filters.action || undefined,
      from,
      to,
    }
  })

  const page = useAsyncData('activity-log', () => api<ActivityLogPage>('/admin/activity-log', { query: query.value }), {
    watch: [query],
    lazy: true,
    default: () => ({ items: [], nextCursor: null }) as ActivityLogPage,
  })

  const entries = computed<ActivityEntry[]>(() => page.data.value.items.map(item => ({
    id: item.id,
    time: formatDayTime(item.createdAt),
    createdAt: item.createdAt,
    actorName: item.actor.displayName,
    // System and Vendor entries have no id: colour them by name.
    actorTone: toneFor(item.actor.id ?? item.actor.displayName ?? ''),
    module: moduleInfo(item.module).label,
    summary: item.summary,
  })))

  const hasNext = computed(() => !!page.data.value.nextCursor)
  const hasPrevious = computed(() => cursors.value.length > 0)

  function next() {
    const cursor = page.data.value.nextCursor
    if (cursor && !page.pending.value) cursors.value = [...cursors.value, cursor]
  }

  function previous() {
    if (!page.pending.value) cursors.value = cursors.value.slice(0, -1)
  }

  const filtered = computed(() => filters.range !== 'all' || !!filters.actorId || !!filters.module || !!filters.action)

  function clearFilters() {
    Object.assign(filters, { range: 'all', actorId: '', module: '', action: '' })
  }

  // ——— Filter choices ———
  const adminOptions = computed<FilterOption[]>(() => [
    { value: '', label: 'All admins' },
    ...admins.data.value.map(admin => ({ value: admin.id, label: fullName(admin) })),
  ])
  const moduleOptions: FilterOption[] = [
    { value: '', label: 'All modules' },
    ...MODULE_KEYS.map(key => ({ value: key, label: moduleInfo(key).label })),
  ]
  const actionOptions: FilterOption[] = [
    { value: '', label: 'All actions' },
    ...Object.entries(ACTIONS).map(([value, label]) => ({ value, label })),
  ]

  return {
    entries,
    pending: page.pending,
    error: page.error,
    refresh: page.refresh,
    filters,
    filtered,
    clearFilters,
    hasNext,
    hasPrevious,
    next,
    previous,
    adminOptions,
    moduleOptions,
    actionOptions,
  }
}
