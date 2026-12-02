import type { CallOutcome } from '#shared/types/admin-api'
import type { OrderCallView, OrderPerson, TimelineStep } from '~/composables/useLiveOrders'

/**
 * Sample orders for the Riders & logistics order page (riders/orders/[id]) until the Riders API exists.
 * Live orders use the real API (useLiveOrders). TODO: connect API.
 */
type OrderStage = 'new' | 'preparing' | 'on-the-way' | 'delivered'

export interface SampleOrder {
  id: string
  shop: string
  shopNote?: string
  orderNote?: string
  customer: string
  area: string
  stage: OrderStage
  time: string
  timeTone: 'danger' | 'warning' | 'normal'
  confirmsAt?: string
  paidWith: string
  total: number
  attention: boolean
}

// TODO: connect API. Sample orders from the Live orders designs (17 live, as in the tabs).
const SAMPLE: SampleOrder[] = [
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

interface ShopStaff {
  name: string
  role: string
  phone: string
  note?: string
}

interface OrderDetails {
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
}

const fmt = (n: number) => n.toLocaleString('en-KE')

/** Details for any order: the design sample for KM-20490, built from the row for the rest. */
function buildDetails(order: SampleOrder): OrderDetails {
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
  }
}

interface SampleCall {
  id: string
  admin: string
  time: string
  outcome: CallOutcome
  text: string
}

const OUTCOME_TAGS: Record<CallOutcome, OrderCallView['tag']> = {
  reached: { label: 'Answered', tone: 'success' },
  no_answer: { label: 'No answer', tone: 'danger' },
  busy: { label: 'Busy', tone: 'warning' },
  voicemail: { label: 'Voicemail', tone: 'warning' },
}

export function useSampleOrders() {
  const calls = useState<Record<string, SampleCall[]>>('sample-order-calls', () => ({
    'KM-20490': [
      { id: 'c2', admin: 'Kevin Otieno', time: '7:58 PM', outcome: 'reached', text: 'Called Grace at Kitchenette. Rider stuck in traffic at Yaya junction, about 10 min away.' },
      { id: 'c1', admin: 'Kevin Otieno', time: '7:56 PM', outcome: 'no_answer', text: 'Called Chinedu (kitchen). No answer.' },
    ],
  }))

  const byId = (id: string) => SAMPLE.find(order => order.id === id)
  const detailsFor = (order: SampleOrder) => buildDetails(order)

  /** The shared People card's rows. */
  function peopleFor(details: OrderDetails): OrderPerson[] {
    return [
      { role: 'Shop', name: details.shop.name, line: details.shop.line, image: details.shop.logo, phone: details.shop.staff[0]?.phone ?? null },
      ...(details.rider ? [{ role: 'Rider' as const, name: details.rider.name, line: details.rider.line, image: details.rider.photo, phone: null }] : []),
      { role: 'Customer', name: details.customer.name, line: details.customer.line, image: details.customer.photo, phone: null },
    ]
  }

  const callsFor = (id: string): OrderCallView[] => (calls.value[id] ?? []).map(call => ({
    id: call.id, by: call.admin, at: call.time, tag: OUTCOME_TAGS[call.outcome], text: call.text,
  }))

  async function logCall(id: string, call: Omit<SampleCall, 'id'>) {
    await new Promise(resolve => setTimeout(resolve, 400))
    calls.value = { ...calls.value, [id]: [{ ...call, id: `c${Date.now()}` }, ...(calls.value[id] ?? [])] }
  }

  return { byId, detailsFor, peopleFor, callsFor, logCall }
}
