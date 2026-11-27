import type { AdminMarketCategory, AdminMarketCategoryPage, MarketCategoryOrderBody, MarketCategoryStatus } from '#shared/types/admin-api'

export type CategoryIcon = 'restaurants' | 'groceries' | 'liquor' | 'shopping' | 'lifestyle' | 'travel' | 'visa' | 'other'

export const CATEGORY_STATUS_LABELS: Record<MarketCategoryStatus, string> = { LIVE: 'Live', COMING_SOON: 'Coming soon', HIDDEN: 'Hidden' }

/** The API has no icons yet: known names get the design's icons, anything else a tag. */
const ICON_MATCHES: [RegExp, CategoryIcon][] = [
  [/restaurant|food|meal|breakfast|lunch|dinner|kitchen/i, 'restaurants'],
  [/grocer|minimart|supermarket/i, 'groceries'],
  [/liquor|beverage|drink|wine|beer/i, 'liquor'],
  [/shopping|fashion/i, 'shopping'],
  [/lifestyle|service|beauty/i, 'lifestyle'],
  [/travel|holiday/i, 'travel'],
  [/visa|immigration|passport/i, 'visa'],
]
export const categoryIcon = (name: string): CategoryIcon => ICON_MATCHES.find(([pattern]) => pattern.test(name))?.[1] ?? 'other'

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })

export interface MarketCategoryRow extends AdminMarketCategory {
  icon: CategoryIcon
  /** "6 Shops" (orders this week aren't in the API yet). */
  shopsLine: string
  /** "Since 2 Nov" while live. */
  liveSinceLabel: string
}

function toRow(item: AdminMarketCategory): MarketCategoryRow {
  const shops = item.shopCount ?? 0
  return {
    ...item,
    icon: categoryIcon(item.name),
    shopsLine: shops ? `${shops} ${shops === 1 ? 'Shop' : 'Shops'}` : 'No Shops yet',
    liveSinceLabel: item.status === 'LIVE' && item.liveSince ? `Since ${shortDate(item.liveSince)}` : '',
  }
}

const PATH = '/admin/marketplace/categories'
const PAGE_SIZE = 100

/** Every category, in Koko Market home order (the list is short; reordering needs all of it). */
async function loadAll(api: ReturnType<typeof useApi>) {
  const items: AdminMarketCategory[] = []
  let cursor: string | undefined
  do {
    const page = await api<AdminMarketCategoryPage>(PATH, { query: { order: 'homepage', limit: PAGE_SIZE, cursor } })
    items.push(...page.items)
    cursor = page.nextCursor ?? undefined
  } while (cursor)
  return items
}

const statusCode = (error: unknown) => (error as { statusCode?: number })?.statusCode ?? 0
const nameError = (error: unknown) => statusCode(error) === 409 ? 'There is already a category with this name.' : apiErrorMessage(error)

type Result = { ok: true } | { ok: false, message: string }

/**
 * Marketplace categories: list, add (starts Hidden), rename, status (Live / Coming soon / Hidden) and
 * the order on Koko Market home. Each action needs its own permission; the screen hides or locks what's missing.
 * TODO: connect API. Orders this week, sub-line notes, Notify me counts and icons aren't in the API yet.
 */
export function useMarketCategories() {
  const api = useApi()
  const { can } = useAdminSession()
  const page = useAsyncData('market-categories', () => loadAll(api), { lazy: true, default: () => [] as AdminMarketCategory[] })

  const categories = computed(() => page.data.value.map(toRow))
  const allowed = computed(() => ({
    create: can('marketplace.categories.create'),
    rename: can('marketplace.categories.update'),
    status: can('marketplace.categories.status.update'),
    order: can('marketplace.categories.order.update'),
  }))

  /** Keeps the position and Shops count the list had (the change responses leave them out). */
  function merge(changed: AdminMarketCategory) {
    page.data.value = page.data.value.map(item => item.id === changed.id ? { ...item, ...changed } : item)
  }

  async function create(name: string): Promise<Result> {
    try {
      await api<AdminMarketCategory>(PATH, { method: 'POST', body: { name } })
      await page.refresh()
      return { ok: true }
    }
    catch (error) {
      return { ok: false, message: nameError(error) }
    }
  }

  async function rename(id: string, name: string): Promise<Result> {
    try {
      merge(await api<AdminMarketCategory>(`${PATH}/${id}`, { method: 'PATCH', body: { name } }))
      return { ok: true }
    }
    catch (error) {
      return { ok: false, message: nameError(error) }
    }
  }

  async function setStatus(id: string, status: MarketCategoryStatus): Promise<Result> {
    try {
      merge(await api<AdminMarketCategory>(`${PATH}/${id}/status`, { method: 'PATCH', body: { status } }))
      return { ok: true }
    }
    catch (error) {
      if (statusCode(error) === 404) await page.refresh()
      return { ok: false, message: apiErrorMessage(error) }
    }
  }

  /** The categories in home order. Dragging writes the new order here, then calls `move`. */
  const order = computed({
    get: () => page.data.value,
    set: (list) => {
      page.data.value = list
    },
  })

  /**
   * Moves a category to `to` (its index in the new order) and saves it. The new order shows at once
   * (after a drag it's already there); reloads if the API says no.
   */
  async function move(id: string, to: number): Promise<Result> {
    const list = [...page.data.value]
    const from = list.findIndex(item => item.id === id)
    const item = list[from]
    if (!item || to < 0 || to >= list.length) return { ok: true }
    if (from !== to) {
      list.splice(from, 1)
      list.splice(to, 0, item)
      page.data.value = list
    }
    const body: MarketCategoryOrderBody = { categoryId: id, beforeCategoryId: list[to + 1]?.id ?? null }
    try {
      await api(`${PATH}/homepage-order`, { method: 'PUT', body })
      return { ok: true }
    }
    catch (error) {
      await page.refresh()
      return { ok: false, message: `${item.name} wasn't moved. ${apiErrorMessage(error)}` }
    }
  }

  return {
    categories,
    order,
    pending: page.pending,
    error: page.error,
    refresh: page.refresh,
    allowed,
    create,
    rename,
    setStatus,
    move,
  }
}
