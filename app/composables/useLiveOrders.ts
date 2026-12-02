import type { MaybeRefOrGetter } from 'vue'
import type {
  CallContact,
  CallOutcome,
  LiveOrderCallLog,
  LiveOrderCallLogBody,
  LiveOrderDetail,
  LiveOrderEvent,
  LiveOrderReminder,
  LiveOrderRow,
  LiveOrdersResponse,
  LiveOrderStage,
  LiveOrdersTab,
} from '#shared/types/admin-api'

// ——— Shared view types (also used by the Riders order page) ———

export type StepState = 'done' | 'changed' | 'current' | 'todo'
export interface TimelineStep {
  title: string
  sub: string
  state: StepState
}

/** A row of the People card. Call / Message show only when there is a phone. */
export interface OrderPerson {
  role: 'Shop' | 'Rider' | 'Customer'
  name: string
  line?: string
  phone: string | null
  image?: string
}

export type TagTone = 'danger' | 'warning' | 'info' | 'success'

/** A row of "Calls and notes". */
export interface OrderCallView {
  id: string
  by: string
  /** Display time, e.g. "7:58 PM". */
  at: string
  tag: { label: string, tone: TagTone }
  text: string
  /** "Check again at 9:17 AM". */
  reminder?: string
}

// ——— Labels ———

export const LIVE_TABS: { value: LiveOrdersTab, label: string }[] = [
  { value: 'all_live', label: 'All live' },
  { value: 'not_accepted', label: 'Not accepted' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'on_the_way', label: 'On the way' },
  { value: 'awaiting_confirm', label: 'Awaiting confirm' },
]

/** Stage tags as in the design ("New", "Delivered"). */
export const STAGE_TAGS: Record<LiveOrderStage, { label: string, tone: TagTone }> = {
  not_accepted: { label: 'New', tone: 'danger' },
  preparing: { label: 'Preparing', tone: 'warning' },
  on_the_way: { label: 'On the way', tone: 'info' },
  awaiting_confirm: { label: 'Delivered', tone: 'success' },
}

/** The order page's status tag ("To customer · 14 min"). */
const STATUS_LABELS: Record<LiveOrderStage, string> = {
  not_accepted: 'Not accepted',
  preparing: 'Preparing',
  on_the_way: 'To customer',
  awaiting_confirm: 'Delivered',
}

/** Time column heading per tab. */
export const TIME_HEADINGS: Record<LiveOrdersTab, string> = {
  all_live: 'Time in stage',
  not_accepted: 'Time to accept',
  preparing: 'Ready time',
  on_the_way: 'Time on the road',
  awaiting_confirm: 'Confirms by itself',
}

const REASONS: Record<string, { label: string, tone: TagTone }> = {
  acceptance_delayed: { label: 'Not accepted in time', tone: 'danger' },
  preparation_overdue: { label: 'Preparation overdue', tone: 'warning' },
  delivery_overdue: { label: 'Delivery overdue', tone: 'warning' },
}

/** "preparation_overdue" → its tag; an unknown reason is shown as words. */
export function alertReason(reason: string) {
  return REASONS[reason] ?? { label: humanize(reason), tone: 'warning' as const }
}

export const CALL_OUTCOMES: { value: CallOutcome, label: string, tag: string, tone: TagTone }[] = [
  { value: 'reached', label: 'Answered · sorting it', tag: 'Answered', tone: 'success' },
  { value: 'no_answer', label: 'No answer', tag: 'No answer', tone: 'danger' },
  { value: 'busy', label: 'Line busy', tag: 'Busy', tone: 'warning' },
  { value: 'voicemail', label: 'Went to voicemail', tag: 'Voicemail', tone: 'warning' },
]

const CONTACT_WORDS: Record<CallContact, string> = { shop: 'the shop', customer: 'the customer', rider: 'the rider' }

const humanize = (value: string) => {
  const words = value.replace(/[_-]+/g, ' ').trim()
  return words ? words[0]!.toUpperCase() + words.slice(1) : 'Update'
}

// ——— Time ———

const MINUTE = 60_000
const time = (iso: string | null | undefined) => (iso ? Date.parse(iso) : Number.NaN)
const nairobiDay = (ms: number) => new Date(ms).toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })

/** "7:31 PM", or "29 Nov, 7:31 PM" when not today (Nairobi time). */
export function clockTime(iso: string | null | undefined, now: number) {
  const at = time(iso)
  if (!Number.isFinite(at)) return '—'
  const date = new Date(at)
  const hours = date.toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
  if (!now || nairobiDay(at) === nairobiDay(now)) return hours
  return `${date.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })}, ${hours}`
}

/** "6 min", "1 h 12 min", "2 d 3 h". */
export function duration(ms: number) {
  const minutes = Math.max(0, Math.floor(ms / MINUTE))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`
  const days = Math.floor(hours / 24)
  return hours % 24 ? `${days} d ${hours % 24} h` : `${days} d`
}

/** Countdown "3:48" (minutes:seconds); hours are added past 60 minutes. */
export function countdown(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const s = String(seconds % 60).padStart(2, '0')
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}:${s}`
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}:${s}`
}

export type TimeTone = 'danger' | 'warning' | 'normal'

/**
 * The Time column. Not accepted: time used of the time to accept; Preparing: until the ready time,
 * then time in stage once marked ready; On the way: time in stage; Awaiting confirm: auto-confirm time.
 * `late` = the order is in Needs attention.
 */
export function timeCell(row: LiveOrderRow, tab: LiveOrdersTab, now: number, late: boolean): { text: string, tone: TimeTone } {
  const entered = time(row.stageEnteredAt)
  const inStage = now - entered
  switch (row.stage) {
    case 'not_accepted': {
      const window = time(row.acceptBy) - entered
      if (!Number.isFinite(window)) return { text: duration(inStage), tone: 'danger' }
      if (inStage < window) return { text: `${countdown(inStage)} of ${countdown(window)}`, tone: 'danger' }
      return { text: `${duration(inStage - window)} over`, tone: 'danger' }
    }
    case 'preparing': {
      const left = time(row.readyBy) - now
      if (!Number.isFinite(left)) return { text: duration(inStage), tone: late ? 'warning' : 'normal' }
      if (left > 0) return { text: `Ready in ${duration(left + MINUTE - 1)}`, tone: late ? 'warning' : 'normal' }
      return { text: `${duration(-left)} late`, tone: 'warning' }
    }
    case 'on_the_way':
      return { text: duration(inStage), tone: late ? 'warning' : 'normal' }
    case 'awaiting_confirm': {
      const at = time(row.autoConfirmAt)
      if (!Number.isFinite(at)) return { text: duration(inStage), tone: 'normal' }
      if (at <= now) return { text: 'Auto-confirm due', tone: 'warning' }
      return { text: `${tab === 'awaiting_confirm' ? 'Confirms' : 'Auto-confirms'} ${clockTime(row.autoConfirmAt, now)}`, tone: 'normal' }
    }
  }
}

/** Second line under the shop: "Ready by 8:10 PM", "Rider left 7:31 PM", "Delivered 7:12 PM". */
export function shopNote(row: LiveOrderRow, now: number) {
  switch (row.stage) {
    case 'not_accepted': return `Placed ${clockTime(row.stageEnteredAt, now)}`
    case 'preparing': return row.readyBy ? `Ready by ${clockTime(row.readyBy, now)}` : 'Marked ready'
    case 'on_the_way': return `Rider left ${clockTime(row.stageEnteredAt, now)}`
    case 'awaiting_confirm': return `Delivered ${clockTime(row.stageEnteredAt, now)}`
  }
}

/** The order page's status tag: "Not accepted · 3:48 of 5:00". */
export function statusTag(stage: LiveOrderStage, row: LiveOrderRow | null, now: number) {
  const { tone } = STAGE_TAGS[stage]
  const label = STATUS_LABELS[stage]
  if (!row || !now) return { label, tone }
  return { label: `${label} · ${timeCell(row, stage, now, false).text}`, tone }
}

/**
 * Server time, ticking every second. All timers count from it so a wrong clock on the admin's
 * computer doesn't matter. 0 until the first Live Orders response (all live data loads in the browser).
 */
export function useLiveClock() {
  const offset = useState('live-clock-offset', () => 0)
  const now = useState('live-clock-now', () => 0)
  function sync(serverTime: string) {
    const at = Date.parse(serverTime)
    if (!Number.isFinite(at)) return
    offset.value = at - Date.now()
    now.value = at
  }
  const tick = () => {
    if (now.value) now.value = Date.now() + offset.value
  }
  return { now, sync, tick }
}

// ——— API helpers ———

/** The API's `detail` message when it has one, else a general message. */
export function liveOrderError(error: unknown) {
  const detail = (error as { data?: { detail?: unknown } })?.data?.detail
  return typeof detail === 'string' && detail ? detail : apiErrorMessage(error)
}

/** KES 88000 → "KSh 880"; other currencies "NGN 1,200". */
export function formatMinor(amountMinor: number, currency: string) {
  const amount = amountMinor / 100
  if (currency === 'KES') return formatKsh(amount)
  return `${currency} ${amount.toLocaleString('en-KE', { maximumFractionDigits: 2 })}`
}

const reminderKey = (reminder: LiveOrderReminder) => reminder.callLogId

// ——— The Live Orders feed (one request fills the board, the sidebar badge and reminders) ———

interface Filters { tab: LiveOrdersTab, shopId: string, area: string }
const TAB_VALUES = LIVE_TABS.map(tab => tab.value)
export const LIVE_ORDERS_PATH = '/live-orders'
const PAGE_SIZE = 25
/** Other pages only need the counts, alerts and reminders. */
const BADGE_PAGE_SIZE = 1
const POLL_MS = 30_000
const OPENED_STORAGE = 'koko-opened-reminders'

// Browser only: the feed never loads during the server render.
let sequence = 0

/**
 * The Live Orders response, shared app-wide. The board reads its filters from the URL
 * (?tab=preparing&shop=<id>&area=<key>); other pages load the default view with one row.
 * Started once by useLiveOrdersPoll() in the admin layout.
 */
export function useLiveOrders() {
  const route = useRoute()
  const router = useRouter()
  const api = useApi()
  const { can } = useAdminSession()
  const { sync } = useLiveClock()
  const { show: toast } = useToast()

  const data = useState<LiveOrdersResponse | null>('live-orders', () => null)
  /** Filters + page size the data belongs to. */
  const loadedKey = useState('live-orders-key', () => '')
  const pages = useState('live-orders-pages', () => 1)
  const error = useState<unknown>('live-orders-error', () => null)
  const loadingMore = useState('live-orders-more', () => false)
  /** Reminders already shown as a toast, and those whose order was opened (they leave the bell). */
  const toasted = useState<string[]>('live-orders-toasted', () => [])
  const opened = useState<string[]>('live-orders-opened', () => [])

  const canRead = computed(() => can('orders.read'))
  const onBoard = computed(() => route.path === LIVE_ORDERS_PATH)

  const filters = computed<Filters>(() => {
    if (!onBoard.value) return { tab: 'all_live', shopId: '', area: '' }
    const { tab, shop, area } = route.query
    return {
      tab: TAB_VALUES.includes(tab as LiveOrdersTab) ? tab as LiveOrdersTab : 'all_live',
      shopId: typeof shop === 'string' ? shop : '',
      area: typeof area === 'string' ? area : '',
    }
  })
  const pageSize = computed(() => (onBoard.value ? PAGE_SIZE : BADGE_PAGE_SIZE))
  const key = computed(() => JSON.stringify([filters.value, pageSize.value]))
  /** The rows on screen belong to other filters: show the skeleton. */
  const loading = computed(() => loadedKey.value !== key.value)

  /** Change the board's filters (URL); a tab or filter change starts again at page 1. */
  function setFilters(next: Partial<Filters>) {
    const merged = { ...filters.value, ...next }
    router.replace({
      query: {
        ...route.query,
        tab: merged.tab === 'all_live' ? undefined : merged.tab,
        shop: merged.shopId || undefined,
        area: merged.area || undefined,
      },
    })
  }

  const fetchPage = (f: Filters, limit: number, after?: string) => api<LiveOrdersResponse>('/admin/live-orders', {
    query: { tab: f.tab, shopId: f.shopId || undefined, area: f.area || undefined, limit, after },
  })

  function announceReminders(reminders: LiveOrderReminder[]) {
    for (const reminder of reminders) {
      const id = reminderKey(reminder)
      if (toasted.value.includes(id) || opened.value.includes(id)) continue
      toasted.value = [...toasted.value, id]
      toast(`Check again: ${reminder.code} · ${reminder.shopName}`, {
        action: { label: 'Open', to: `${LIVE_ORDERS_PATH}/${reminder.orderId}` },
        icon: 'bell',
        duration: 10_000,
      })
    }
  }

  /** Loads (or reloads) every page on screen. Old responses are dropped when a newer request started. */
  async function refresh() {
    if (!canRead.value) {
      data.value = null
      loadedKey.value = ''
      return
    }
    const requestKey = key.value
    const f = filters.value
    const limit = pageSize.value
    const fresh = requestKey !== loadedKey.value
    if (fresh) pages.value = 1
    const want = pages.value
    const id = ++sequence
    try {
      const first = await fetchPage(f, limit)
      const orders = [...first.orders]
      let cursor = first.nextCursor
      for (let page = 1; page < want && cursor; page++) {
        const next = await fetchPage(f, limit, cursor)
        orders.push(...next.orders.filter(row => !orders.some(seen => seen.id === row.id)))
        cursor = next.nextCursor
      }
      if (id !== sequence) return
      data.value = { ...first, orders, nextCursor: cursor }
      loadedKey.value = requestKey
      error.value = null
      sync(first.serverTime)
      announceReminders(first.myReminders ?? [])
    }
    catch (caught) {
      if (id !== sequence) return
      error.value = caught
      // A failed first load shows the error; a failed refresh keeps the rows on screen.
      if (fresh) {
        data.value = null
        loadedKey.value = requestKey
      }
    }
  }

  async function loadMore() {
    const cursor = data.value?.nextCursor
    if (!cursor || loadingMore.value || loading.value) return
    const id = sequence
    const requestKey = key.value
    loadingMore.value = true
    try {
      const next = await fetchPage(filters.value, pageSize.value, cursor)
      if (id !== sequence || requestKey !== key.value || !data.value) return
      const orders = data.value.orders
      data.value = {
        ...data.value,
        orders: [...orders, ...next.orders.filter(row => !orders.some(seen => seen.id === row.id))],
        nextCursor: next.nextCursor,
      }
      pages.value++
    }
    catch (caught) {
      toast(liveOrderError(caught))
    }
    finally {
      loadingMore.value = false
    }
  }

  /** Due reminders not yet opened (the bell). */
  const reminders = computed(() => (data.value?.myReminders ?? []).filter(reminder => !opened.value.includes(reminderKey(reminder))))

  /** The order page was opened: its reminders leave the bell (remembered in this browser). */
  function markOpened(orderId: string) {
    const keys = (data.value?.myReminders ?? []).filter(reminder => reminder.orderId === orderId).map(reminderKey)
    if (!keys.length) return
    opened.value = [...new Set([...opened.value, ...keys])].slice(-100)
    try {
      localStorage.setItem(OPENED_STORAGE, JSON.stringify(opened.value))
    }
    catch {
      // Storage blocked: remembered until the page reloads.
    }
  }

  /** Reminders opened before a reload. */
  function restoreOpened() {
    try {
      const saved = JSON.parse(localStorage.getItem(OPENED_STORAGE) ?? '[]')
      if (Array.isArray(saved)) opened.value = [...new Set([...opened.value, ...saved.filter(item => typeof item === 'string')])]
    }
    catch {
      // Nothing saved, or storage blocked.
    }
  }

  const attentionCount = computed(() => data.value?.needsAttention.orderCount ?? 0)

  return { data, error, loading, loadingMore, filters, setFilters, refresh, loadMore, reminders, markOpened, restoreOpened, attentionCount, canRead, key }
}

/**
 * Starts the feed in the admin layout: loads on start and on filter changes, then every 30 seconds
 * while the tab is visible, and again when the admin comes back to the tab. Also ticks the clock.
 */
export function useLiveOrdersPoll() {
  const { refresh, key, canRead, restoreOpened } = useLiveOrders()
  const { tick } = useLiveClock()
  let poll: ReturnType<typeof setInterval> | undefined
  let clock: ReturnType<typeof setInterval> | undefined

  const visible = () => document.visibilityState === 'visible'
  const onVisibility = () => {
    if (visible()) refresh()
  }

  onMounted(() => {
    restoreOpened()
    watch([key, canRead], () => refresh(), { immediate: true })
    poll = setInterval(() => {
      if (visible()) refresh()
    }, POLL_MS)
    clock = setInterval(tick, 1000)
    document.addEventListener('visibilitychange', onVisibility)
  })
  onBeforeUnmount(() => {
    clearInterval(poll)
    clearInterval(clock)
    document.removeEventListener('visibilitychange', onVisibility)
  })
}

// ——— One order ———

interface OrderPage {
  detail: LiveOrderDetail
  /** Its Live Orders row (accept / ready / auto-confirm times); null when it is no longer listed. */
  row: LiveOrderRow | null
}

export const liveOrderKey = (id: string) => `live-order-${id}`

/** The order page: GET /admin/live-orders/:id, plus its row for the timers. Reloads every 30 seconds. */
export function useLiveOrder(id: MaybeRefOrGetter<string>) {
  const api = useApi()
  const { sync } = useLiveClock()
  const { can } = useAdminSession()

  async function load(orderId: string): Promise<OrderPage> {
    const detail = await api<LiveOrderDetail>(`/admin/live-orders/${encodeURIComponent(orderId)}`)
    let row: LiveOrderRow | null = null
    try {
      // Search matches part of the code (KM-1 also finds KM-12), so follow a few pages to the exact order.
      let after: string | undefined
      for (let page = 0; page < 4 && !row; page++) {
        const list = await api<LiveOrdersResponse>('/admin/live-orders', { query: { tab: detail.stage, search: detail.code, limit: PAGE_SIZE, after } })
        sync(list.serverTime)
        row = list.orders.find(order => order.id === detail.id) ?? null
        if (!list.nextCursor) break
        after = list.nextCursor
      }
    }
    catch {
      // The timers are extra: the page still works without them.
    }
    return { detail, row }
  }

  const page = useAsyncData<OrderPage | null>(() => liveOrderKey(toValue(id)), () => load(toValue(id)), { server: false, lazy: true, default: () => null })

  /** 400 / 404: not a live order (wrong link, or delivered / cancelled and gone). */
  const notFound = computed(() => [400, 404].includes((page.error.value as { statusCode?: number } | null)?.statusCode ?? 0))

  /** When a call was last saved: a refresh that started before it would drop the new call. */
  let savedAt = 0
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    // Quiet refresh: a failed one keeps the order on screen.
    timer = setInterval(async () => {
      if (document.visibilityState !== 'visible' || !page.data.value || page.pending.value) return
      const orderId = toValue(id)
      const startedAt = Date.now()
      try {
        const fresh = await load(orderId)
        if (orderId === toValue(id) && startedAt > savedAt) page.data.value = fresh
      }
      catch {
        // Try again next time.
      }
    }, POLL_MS)
  })
  onBeforeUnmount(() => clearInterval(timer))

  const canLogCalls = computed(() => can('orders.manage'))

  /** POST …/call-logs; the new entry goes to the top of the call history. */
  async function logCall(body: LiveOrderCallLogBody): Promise<{ ok: true } | { ok: false, message: string }> {
    try {
      const entry = await api<LiveOrderCallLog>(`/admin/live-orders/${encodeURIComponent(toValue(id))}/call-logs`, { method: 'POST', body })
      savedAt = Date.now()
      const current = page.data.value
      if (current) {
        const callLogs = [entry, ...current.detail.callLogs.filter(call => call.id !== entry.id)]
        page.data.value = { ...current, detail: { ...current.detail, callLogs } }
      }
      return { ok: true }
    }
    catch (error) {
      return { ok: false, message: liveOrderError(error) }
    }
  }

  return { data: page.data, pending: page.pending, error: page.error, refresh: page.refresh, notFound, canLogCalls, logCall }
}

// ——— Order page views ———

const STEPS = ['placed', 'accepted', 'ready', 'picked_up', 'delivered'] as const
const TODO_TITLES: Record<(typeof STEPS)[number], string> = {
  placed: 'Order placed',
  accepted: 'Accepted by the shop',
  ready: 'Ready for pickup',
  picked_up: 'Collected by the rider',
  delivered: 'Delivered',
}

function eventTitle(event: LiveOrderEvent) {
  const name = event.actor?.name
  switch (event.type) {
    case 'placed': return 'Order placed'
    case 'accepted': return name ? `Accepted by ${name}` : 'Accepted by the shop'
    case 'ready': return 'Ready for pickup'
    case 'picked_up': return name ? `Collected by ${name}` : 'Collected'
    case 'delivered': return name ? `Delivered by ${name}` : 'Delivered'
    default: return humanize(event.type)
  }
}

/** Timeline: what happened (API events), then the steps still to come; the next one is "now". */
export function timelineSteps(detail: LiveOrderDetail, row: LiveOrderRow | null, now: number): TimelineStep[] {
  const events = [...detail.timeline].sort((a, b) => time(a.at) - time(b.at))
  const total = formatMinor(detail.total.amountMinor, detail.total.currency)
  const done: TimelineStep[] = events.map(event => ({
    title: eventTitle(event),
    sub: [
      clockTime(event.at, now),
      event.type === 'placed' ? total : '',
      event.type === 'accepted' && event.readyBy ? `ready by ${clockTime(event.readyBy, now)}` : '',
      event.type === 'ready' && event.actor?.name ? event.actor.name : '',
    ].filter(Boolean).join(' · '),
    state: 'done',
  }))

  const seen = new Set(events.map(event => event.type))
  const upcoming = STEPS.filter(step => !seen.has(step))
  const steps: TimelineStep[] = upcoming.map((step, index) => ({ title: TODO_TITLES[step], sub: '', state: index === 0 ? 'current' : 'todo' }))
  const next = steps[0]
  if (next && row) {
    if (upcoming[0] === 'accepted' && row.acceptBy) next.sub = `Must accept by ${clockTime(row.acceptBy, now)}`
    if (upcoming[0] === 'ready' && row.readyBy) next.sub = `Ready by ${clockTime(row.readyBy, now)}`
  }
  if (detail.stage === 'awaiting_confirm') {
    steps.push({
      title: 'Customer confirms',
      sub: row?.autoConfirmAt ? `Or it confirms by itself at ${clockTime(row.autoConfirmAt, now)}` : '',
      state: 'current',
    })
  }
  return [...done, ...steps]
}

/** People card: shop (phone), rider when there is one, customer. */
export function orderPeople(detail: LiveOrderDetail): OrderPerson[] {
  const { shop, customer, rider } = detail.people
  return [
    { role: 'Shop', name: shop.name, line: shop.phone ?? 'No phone number', phone: shop.phone },
    ...(rider?.name ? [{ role: 'Rider' as const, name: rider.name, phone: null }] : []),
    { role: 'Customer', name: customer.name, phone: null },
  ]
}

/** The Log a call choices: Shop · Customer · Rider (rider only once there is one). */
export function callContacts(detail: LiveOrderDetail) {
  const first = (name: string) => name.trim().split(/\s+/)[0] ?? name
  const { shop, customer, rider } = detail.people
  return [
    { value: 'shop' as const, label: `Shop · ${first(shop.name)}` },
    { value: 'customer' as const, label: `Customer · ${first(customer.name)}` },
    ...(rider?.name ? [{ value: 'rider' as const, label: `Rider · ${first(rider.name)}` }] : []),
  ]
}

export function callViews(calls: readonly LiveOrderCallLog[], now: number): OrderCallView[] {
  return calls.map((call) => {
    const outcome = CALL_OUTCOMES.find(option => option.value === call.outcome)
    return {
      id: call.id,
      by: call.loggedBy,
      at: clockTime(call.loggedAt, now),
      tag: outcome ? { label: outcome.tag, tone: outcome.tone } : { label: humanize(call.outcome), tone: 'warning' },
      text: [`Called ${CONTACT_WORDS[call.contact] ?? call.contact}.`, call.note?.trim()].filter(Boolean).join(' '),
      reminder: call.remindAt ? `Check again at ${clockTime(call.remindAt, now)}` : undefined,
    }
  })
}

/** "Large · extra cheese, no onions" for an item line. */
export function itemExtras(item: LiveOrderDetail['items'][number]) {
  const options = (item.selectedOptions ?? []).map((option) => {
    if (typeof option === 'string') return option
    const value = option as { name?: unknown, label?: unknown, value?: unknown }
    return [value.name, value.label, value.value].find(part => typeof part === 'string') as string | undefined
  }).filter(Boolean)
  return [item.variant, options.join(', ')].filter(Boolean).join(' · ')
}
