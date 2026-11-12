export type OrderStage = 'new' | 'preparing' | 'on-the-way' | 'delivered'
export type TimeTone = 'danger' | 'warning' | 'normal'
export type OrdersTab = 'all' | OrderStage

export interface LiveOrder {
  id: string
  shop: string
  /** Second line under the shop: "Owner + 2 staff alerted", "Ready by 8:10 PM", "Rider left 7:44 PM". */
  shopNote?: string
  /** Second line under the order number: "Kevin calling". */
  orderNote?: string
  customer: string
  area: string
  stage: OrderStage
  /** Time in stage (static until the API is connected). Delivered orders use `confirmsAt`. */
  time: string
  timeTone: TimeTone
  /** Delivered orders confirm by themselves at this time ("8:12"). */
  confirmsAt?: string
  paidWith: string
  total: number
  /** Not accepted, or late: shown in "Needs attention" and counted on the sidebar badge. */
  attention: boolean
}

export const STAGE_LABELS: Record<OrderStage, string> = {
  'new': 'New',
  'preparing': 'Preparing',
  'on-the-way': 'On the way',
  'delivered': 'Delivered',
}

/** Time column heading per tab. */
export const TIME_HEADINGS: Record<OrdersTab, string> = {
  'all': 'Time in stage',
  'new': 'Time in stage',
  'preparing': 'Time in stage',
  'on-the-way': 'Time on the road',
  'delivered': 'Confirms by itself',
}

/** What the time column says for an order on a tab ("Auto-confirms 8:12" on All live, "Confirms 8:12" on its own tab). */
export function timeText(order: LiveOrder, tab: OrdersTab) {
  if (order.stage !== 'delivered') return order.time
  return tab === 'delivered' ? `Confirms ${order.confirmsAt}` : `Auto-confirms ${order.confirmsAt}`
}

export type OrderActionKind = 'call-shop' | 'call-customer' | 'resend' | 'open'
export interface OrderAction {
  kind: OrderActionKind
  primary?: boolean
}

/** Row buttons: "Needs attention" rows lead with a green Call Shop; the rest get Open. */
export function orderActions(order: LiveOrder): OrderAction[] {
  if (!order.attention) return [{ kind: 'open' }]
  switch (order.stage) {
    case 'new': return [{ kind: 'call-shop', primary: true }, { kind: 'resend' }]
    case 'on-the-way': return [{ kind: 'call-shop', primary: true }, { kind: 'call-customer' }]
    default: return [{ kind: 'call-shop', primary: true }, { kind: 'open' }]
  }
}

// TODO: connect API. Sample orders from the Live orders designs (17 live, as in the tabs).
const SAMPLE: LiveOrder[] = [
  { id: 'KM-20492', shop: 'Kitchenette Nairobi', shopNote: 'Owner + 2 staff alerted', orderNote: 'Kevin calling', customer: 'James O.', area: 'Kilimani', stage: 'new', time: '3:48 of 5:00', timeTone: 'danger', paidWith: 'KES wallet', total: 3100, attention: true },
  { id: 'KM-20481', shop: 'Kitchenette Nairobi', shopNote: 'Rider left 7:31 PM', customer: 'Tobi A.', area: 'Lavington', stage: 'on-the-way', time: '48 min', timeTone: 'warning', paidWith: 'M-Pesa', total: 2650, attention: true },
  { id: 'KM-20490', shop: 'Mama Put Westlands', shopNote: 'Ready time was 7:56', customer: 'Grace N.', area: 'Westlands', stage: 'preparing', time: '11 min late', timeTone: 'warning', paidWith: 'Card · KES', total: 2340, attention: true },
  { id: 'KM-20494', shop: 'Eko Market Kilimani', shopNote: 'Ready by 8:10 PM', customer: 'Mary W.', area: 'Kilimani', stage: 'preparing', time: '14 min', timeTone: 'normal', paidWith: 'USDT', total: 4180, attention: false },
  { id: 'KM-20495', shop: 'Suya Spot Lavington', shopNote: 'Ready by 8:15 PM', customer: 'Ifeoma D.', area: 'Lavington', stage: 'preparing', time: '9 min', timeTone: 'normal', paidWith: 'M-Pesa', total: 1890, attention: false },
  { id: 'KM-20496', shop: 'Naija Foodstuff Hub', shopNote: 'Swap sent to customer', customer: 'Ade B.', area: 'Kileleshwa', stage: 'preparing', time: '6 min', timeTone: 'normal', paidWith: 'Pay with Naira', total: 3420, attention: false },
  { id: 'KM-20497', shop: 'Kitchenette Nairobi', shopNote: 'Ready by 8:25 PM', customer: 'Brian M.', area: 'Kilimani', stage: 'preparing', time: '4 min', timeTone: 'normal', paidWith: 'KES wallet', total: 2210, attention: false },
  { id: 'KM-20498', shop: 'Mama Put Westlands', shopNote: 'Ready by 8:30 PM', customer: 'Zainab H.', area: 'Parklands', stage: 'preparing', time: '2 min', timeTone: 'normal', paidWith: 'Card · KES', total: 1760, attention: false },
  { id: 'KM-20487', shop: 'Eko Market Kilimani', shopNote: 'Rider left 7:44 PM', customer: 'Samuel K.', area: 'Hurlingham', stage: 'on-the-way', time: '23 min', timeTone: 'normal', paidWith: 'KES wallet', total: 2980, attention: false },
  { id: 'KM-20489', shop: 'Mama Put Westlands', shopNote: 'Rider left 7:49 PM', customer: 'Lilian A.', area: 'Westlands', stage: 'on-the-way', time: '18 min', timeTone: 'normal', paidWith: 'M-Pesa', total: 2140, attention: false },
  { id: 'KM-20491', shop: 'Suya Spot Lavington', shopNote: 'Rider left 7:55 PM', customer: 'Chidi E.', area: 'Lavington', stage: 'on-the-way', time: '12 min', timeTone: 'normal', paidWith: 'Points + KES', total: 2560, attention: false },
  { id: 'KM-20493', shop: 'Naija Foodstuff Hub', shopNote: 'Rider left 8:01 PM', customer: 'Funke O.', area: 'Kileleshwa', stage: 'on-the-way', time: '6 min', timeTone: 'normal', paidWith: 'Pay with Naira', total: 3870, attention: false },
  { id: 'KM-20486', shop: 'Kitchenette Nairobi', shopNote: 'Delivered 7:12 PM', customer: 'Ruth K.', area: 'Hurlingham', stage: 'delivered', time: '', confirmsAt: '8:12', timeTone: 'normal', paidWith: 'KES wallet', total: 2430, attention: false },
  { id: 'KM-20484', shop: 'Suya Spot Lavington', shopNote: 'Delivered 7:26 PM', customer: 'Daniel W.', area: 'Lavington', stage: 'delivered', time: '', confirmsAt: '8:26', timeTone: 'normal', paidWith: 'M-Pesa', total: 1980, attention: false },
  { id: 'KM-20483', shop: 'Mama Put Westlands', shopNote: 'Delivered 7:38 PM', customer: 'Amina S.', area: 'Westlands', stage: 'delivered', time: '', confirmsAt: '8:38', timeTone: 'normal', paidWith: 'Card · KES', total: 2760, attention: false },
  { id: 'KM-20485', shop: 'Eko Market Kilimani', shopNote: 'Delivered 7:47 PM', customer: 'Peter N.', area: 'Kilimani', stage: 'delivered', time: '', confirmsAt: '8:47', timeTone: 'normal', paidWith: 'USDT', total: 3340, attention: false },
  { id: 'KM-20488', shop: 'Naija Foodstuff Hub', shopNote: 'Delivered 7:58 PM', customer: 'Joy E.', area: 'Kileleshwa', stage: 'delivered', time: '', confirmsAt: '8:58', timeTone: 'normal', paidWith: 'Points + KES', total: 2890, attention: false },
]

// ——— Order details ———

export type StepState = 'done' | 'changed' | 'current' | 'todo'
export interface TimelineStep {
  title: string
  sub: string
  state: StepState
}

export interface ShopStaff {
  name: string
  role: string
  phone: string
  note?: string
}

export interface OrderDetails {
  status: { label: string, tone: 'danger' | 'warning' | 'info' | 'success' }
  timeline: TimelineStep[]
  shop: { name: string, line: string, logo?: string, staff: ShopStaff[] }
  rider?: { name: string, line: string, photo?: string }
  customer: { name: string, line: string, photo?: string }
  money: {
    paid: number
    paidNote: string
    back?: { amount: number, note: string }
    shop: number
    shopNote: string
    koko: number
    kokoNote: string
  }
  /** Full refund on cancel: what goes back to the KES wallet and in points. */
  refund: { wallet: number, points: number }
  /** Not accepted: the delayed-order pop-up. */
  delay?: {
    left: string
    /** Share of the 5 minutes still left, 0–1 (ring). */
    leftShare: number
    placed: string
    autoCancel: string
    sent: { label: string, ok: boolean }[]
  }
}

const SHOPS: Record<string, { line: string, logo?: string, staff: ShopStaff[] }> = {
  'Kitchenette Nairobi': {
    line: 'Opposite Yaya Centre',
    logo: '/images/demo/kitchenette-logo.png',
    staff: [
      { name: 'Grace', role: 'front desk', phone: '+254 733 902 551', note: 'read WhatsApp 1 min ago' },
      { name: 'Chinedu', role: 'kitchen', phone: '+254 722 418 104' },
      { name: 'Adaeze', role: 'owner', phone: '+254 712 345 678' },
    ],
  },
  'Mama Put Westlands': {
    line: 'Near Sarit Centre',
    staff: [{ name: 'Bisi', role: 'front desk', phone: '+254 711 220 431' }, { name: 'Emeka', role: 'owner', phone: '+254 720 118 902' }],
  },
  'Eko Market Kilimani': {
    line: 'Argwings Kodhek Road',
    staff: [{ name: 'Wanjiru', role: 'front desk', phone: '+254 745 330 218' }, { name: 'Tunde', role: 'owner', phone: '+254 701 552 870' }],
  },
  'Suya Spot Lavington': {
    line: 'Lavington Green',
    staff: [{ name: 'Musa', role: 'grill', phone: '+254 768 214 509' }, { name: 'Halima', role: 'owner', phone: '+254 722 903 114' }],
  },
  'Naija Foodstuff Hub': {
    line: 'Kileleshwa, off Othaya Road',
    staff: [{ name: 'Ngozi', role: 'front desk', phone: '+254 790 441 336' }, { name: 'Obi', role: 'owner', phone: '+254 712 660 427' }],
  },
}

/** KM-20490 exactly as in the Order details design. */
const DESIGN_DETAILS: OrderDetails = {
  status: { label: 'To customer · 14 min', tone: 'info' },
  timeline: [
    { title: 'Paid · M-Pesa · delivery', sub: '7:31 PM · KSh 2,340', state: 'done' },
    { title: 'Accepted by Chinedu on WhatsApp', sub: '7:32 PM · ready in 25 min · rider requested', state: 'done' },
    { title: 'Peter M. accepted the ride', sub: '7:33 PM · must reach the shop by 7:50', state: 'done' },
    { title: 'Shop removed 2× fried plantain', sub: '7:40 PM · "finished for today" · KSh 440 to customer\'s market wallet', state: 'changed' },
    { title: 'Peter M. at the shop', sub: '7:49 PM · on time', state: 'done' },
    { title: 'Collected', sub: '7:57 PM', state: 'done' },
    { title: 'To customer', sub: 'Riverside Gardens, Kilimani · 3.4 km', state: 'current' },
    { title: 'Delivered', sub: 'Rider confirms, customer asked too', state: 'todo' },
  ],
  shop: { name: 'Kitchenette Kilimani', line: 'Opposite Yaya Centre · Chinedu, Grace', logo: '/images/demo/kitchenette-logo.png', staff: SHOPS['Kitchenette Nairobi']!.staff },
  // Demo photos reuse the admin avatars.
  rider: { name: 'Peter Mwangi · KMFG 213C', line: 'Collected 7:57 PM · no live location', photo: '/images/demo/avatar-martin-koko.jpg' },
  customer: { name: 'James O. · +254 722 ••• 310', line: 'Apt 4B, Riverside Gardens · "call at the gate"', photo: '/images/demo/avatar-james-oyewale.jpg' },
  money: {
    paid: 2340,
    paidNote: 'Food 2,090 + pack 100 + delivery 150',
    back: { amount: 440, note: 'Plantain removed' },
    shop: 1600,
    shopNote: 'Food 1,500 + pack 100',
    koko: 300,
    kokoNote: '10% KSh 150 + delivery KSh 150',
  },
  refund: { wallet: 2310, points: 1250 },
}

const DESIGN_DELAY: OrderDetails['delay'] = {
  left: '1:12',
  leftShare: 72 / 300,
  placed: '7:40 PM',
  autoCancel: '7:45 PM',
  sent: [
    { label: 'WhatsApp · Chinedu · delivered', ok: true },
    { label: 'WhatsApp · Grace · read', ok: true },
    { label: 'SMS · both', ok: true },
    { label: 'Email', ok: true },
    { label: 'Dashboard sound · tab closed', ok: false },
  ],
}

const fmt = (n: number) => n.toLocaleString('en-KE')

/** Details for any order: the design sample for KM-20490, built from the row for the rest. */
function buildDetails(order: LiveOrder): OrderDetails {
  if (order.id === 'KM-20490') return DESIGN_DETAILS
  const shop = SHOPS[order.shop] ?? { line: order.area, staff: [] }
  const food = order.total - 250
  const commission = Math.round(food / 11)
  const reached = { 'new': 1, 'preparing': 2, 'on-the-way': 4, 'delivered': 6 }[order.stage]
  const titles: [string, string][] = [
    [`Paid · ${order.paidWith} · delivery`, formatKsh(order.total)],
    ['Accepted by the shop', order.stage === 'new' ? 'Waiting · auto-cancels after 5 minutes' : 'Ready time agreed · rider requested'],
    ['Preparing', order.stage === 'preparing' ? order.shopNote ?? '' : ''],
    ['Collected', order.stage === 'on-the-way' ? order.shopNote ?? '' : ''],
    ['To customer', order.area],
    ['Delivered', order.stage === 'delivered' ? `${order.shopNote} · confirms by itself at ${order.confirmsAt}` : 'Rider confirms, customer asked too'],
  ]
  const timeline = titles.map(([title, sub], index): TimelineStep => ({
    title,
    sub,
    state: index < reached ? 'done' : index === reached ? 'current' : 'todo',
  }))
  const status: OrderDetails['status'] = {
    'new': { label: `Not accepted · ${order.time}`, tone: 'danger' as const },
    'preparing': { label: `Preparing · ${order.time}`, tone: 'warning' as const },
    'on-the-way': { label: `To customer · ${order.time}`, tone: 'info' as const },
    'delivered': { label: `Delivered · confirms ${order.confirmsAt}`, tone: 'success' as const },
  }[order.stage]
  const points = order.paidWith.includes('Points') ? 2000 : 0
  return {
    status,
    timeline,
    shop: { name: order.shop, line: `${shop.line} · ${shop.staff.map(person => person.name).join(', ')}`, logo: shop.logo, staff: shop.staff },
    rider: reached >= 3 ? { name: 'Peter Mwangi · KMFG 213C', line: order.shopNote ?? '', photo: '/images/demo/avatar-martin-koko.jpg' } : undefined,
    customer: { name: order.customer, line: order.area },
    money: {
      paid: order.total,
      paidNote: `Food ${fmt(food)} + pack 100 + delivery 150`,
      shop: food - commission + 100,
      shopNote: `Food ${fmt(food - commission)} + pack 100`,
      koko: commission + 150,
      kokoNote: `10% ${formatKsh(commission)} + delivery KSh 150`,
    },
    refund: { wallet: order.total - points / 10, points },
    delay: order.stage === 'new'
      ? { ...DESIGN_DELAY!, sent: order.shop === 'Kitchenette Nairobi' ? DESIGN_DELAY!.sent : [{ label: 'WhatsApp · sent', ok: true }, { label: 'SMS · sent', ok: true }] }
      : undefined,
  }
}

// ——— Calls and notes ———

export type CallOutcome = 'answered' | 'no-answer' | 'wrong-number' | 'closed'
export const CALL_OUTCOMES: { value: CallOutcome, label: string, tag: string, tone: 'success' | 'danger' | 'warning' }[] = [
  { value: 'answered', label: 'Answered · sorting it', tag: 'Answered', tone: 'success' },
  { value: 'no-answer', label: 'No answer', tag: 'No answer', tone: 'danger' },
  { value: 'wrong-number', label: 'Wrong or switched off', tag: 'Wrong number', tone: 'danger' },
  { value: 'closed', label: 'Store says it\'s closed', tag: 'Closed', tone: 'warning' },
]

export interface OrderCall {
  id: string
  admin: string // username
  time: string // "7:58 PM"
  outcome: CallOutcome
  text: string
}

/**
 * Live orders and their details, shared by the board, order pages and Overview.
 * TODO: connect API. Times are static text until then.
 */
export function useLiveOrders() {
  const orders = useState<LiveOrder[]>('live-orders', () => SAMPLE.map(order => ({ ...order })))
  const calls = useState<Record<string, OrderCall[]>>('order-calls', () => ({
    'KM-20490': [
      { id: 'c2', admin: 'kevin.otieno', time: '7:58 PM', outcome: 'answered', text: 'Called Grace at Kitchenette. Rider stuck in traffic at Yaya junction, about 10 min away.' },
      { id: 'c1', admin: 'kevin.otieno', time: '7:56 PM', outcome: 'no-answer', text: 'Called Chinedu (kitchen). No answer.' },
    ],
  }))

  const count = (stage: OrderStage) => orders.value.filter(order => order.stage === stage).length
  const attention = computed(() => orders.value.filter(order => order.attention))

  const tabs = computed(() => [
    { value: 'all' as const, label: 'All live', count: orders.value.length },
    { value: 'new' as const, label: 'Not accepted', count: count('new'), alert: true },
    { value: 'preparing' as const, label: 'Preparing', count: count('preparing') },
    { value: 'on-the-way' as const, label: 'On the way', count: count('on-the-way') },
    { value: 'delivered' as const, label: 'Awaiting confirm', count: count('delivered') },
  ])

  const byId = (id: string) => orders.value.find(order => order.id === id)
  const detailsFor = (order: LiveOrder) => buildDetails(order)
  const callsFor = (id: string) => calls.value[id] ?? []

  async function logCall(id: string, call: Omit<OrderCall, 'id'>) {
    // TODO: connect API, e.g. $fetch(`/api/admin/orders/${id}/calls`, { method: 'POST', body: call })
    await new Promise(resolve => setTimeout(resolve, 400))
    calls.value = { ...calls.value, [id]: [{ ...call, id: `c${Date.now()}` }, ...callsFor(id)] }
  }

  async function cancelOrder(id: string) {
    // TODO: connect API, e.g. $fetch(`/api/admin/orders/${id}/cancel`, { method: 'POST', body: { reason, refund } })
    await new Promise(resolve => setTimeout(resolve, 600))
    orders.value = orders.value.filter(order => order.id !== id)
  }

  return { orders, attention, tabs, byId, detailsFor, callsFor, logCall, cancelOrder }
}
