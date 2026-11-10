export type OrderStage = 'new' | 'preparing' | 'on-the-way' | 'delivered'
export type TimeTone = 'danger' | 'warning' | 'normal'

export interface LiveOrder {
  id: string
  vendor: string
  /** Second line under the vendor (Operations view): "Owner + 2 staff alerted". */
  vendorNote?: string
  /** Second line under the order number: "Kevin calling". */
  orderNote?: string
  customer: string
  area: string
  stage: OrderStage
  /** Time in stage as each view shows it (static until the API is connected). */
  time: string
  /** The Operations view words some times differently ("11 min late"). */
  boardTime?: string
  timeTone: TimeTone
  paidWith: string
  /** Not accepted, or late: shown in "Needs attention" and counted on the sidebar badge. */
  attention: boolean
}

export const STAGE_LABELS: Record<OrderStage, string> = {
  'new': 'New',
  'preparing': 'Preparing',
  'on-the-way': 'On the way',
  'delivered': 'Delivered',
}

export type OrdersTab = 'all' | OrderStage

export type OrderActionKind = 'call-vendor' | 'call-customer' | 'whatsapp' | 'resend' | 'note' | 'open'
export interface OrderAction {
  kind: OrderActionKind
  primary?: boolean
}

/** Team admin view buttons, by stage (Live orders 1). The not-accepted call is the green one. */
export function teamActions(order: LiveOrder): OrderAction[] {
  switch (order.stage) {
    case 'new': return [{ kind: 'call-vendor', primary: true }, { kind: 'whatsapp' }]
    case 'preparing': return [{ kind: 'call-vendor' }, { kind: 'note' }]
    default: return [{ kind: 'call-vendor' }, { kind: 'call-customer' }]
  }
}

/** Operations view buttons (Live orders 2): "Needs attention" rows lead with a green Call vendor. */
export function boardActions(order: LiveOrder): OrderAction[] {
  if (!order.attention) return [{ kind: 'open' }]
  switch (order.stage) {
    case 'new': return [{ kind: 'call-vendor', primary: true }, { kind: 'resend' }]
    case 'on-the-way': return [{ kind: 'call-vendor', primary: true }, { kind: 'call-customer' }]
    default: return [{ kind: 'call-vendor', primary: true }, { kind: 'open' }]
  }
}

// TODO: connect API. Sample orders from both Live orders designs (17 live, as in the tabs).
const SAMPLE: LiveOrder[] = [
  { id: 'KM-20492', vendor: 'Kitchenette Nairobi', vendorNote: 'Owner + 2 staff alerted', orderNote: 'Kevin calling', customer: 'James O.', area: 'Kilimani', stage: 'new', time: '3:48 of 5:00', timeTone: 'danger', paidWith: 'KES wallet', attention: true },
  { id: 'KM-20481', vendor: 'Kitchenette Nairobi', vendorNote: 'Rider left 7:31 PM', customer: 'Tobi A.', area: 'Lavington', stage: 'on-the-way', time: '48 min · late', boardTime: '48 min', timeTone: 'warning', paidWith: 'M-Pesa', attention: true },
  { id: 'KM-20490', vendor: 'Mama Put Westlands', vendorNote: 'Ready time was 7:56', customer: 'Grace N.', area: 'Westlands', stage: 'preparing', time: '31 min · late', boardTime: '11 min late', timeTone: 'warning', paidWith: 'Card · KES', attention: true },
  { id: 'KM-20496', vendor: 'Naija Foodstuff Hub', vendorNote: 'Swap sent to customer', customer: 'Ade B.', area: 'Kileleshwa', stage: 'preparing', time: '6 min', timeTone: 'normal', paidWith: 'Pay with Naira', attention: false },
  { id: 'KM-20494', vendor: 'Eko Market Kilimani', customer: 'Mary W.', area: 'Kilimani', stage: 'preparing', time: '14 min', timeTone: 'normal', paidWith: 'USDT', attention: false },
  { id: 'KM-20488', vendor: 'Naija Foodstuff Hub', customer: 'Ade B.', area: 'Kileleshwa', stage: 'preparing', time: '12 min', timeTone: 'normal', paidWith: 'M-Pesa', attention: false },
  { id: 'KM-20487', vendor: 'Mama Put Westlands', customer: 'Lucy M.', area: 'Westlands', stage: 'preparing', time: '22 min · late', boardTime: '4 min late', timeTone: 'warning', paidWith: 'KES wallet', attention: false },
  { id: 'KM-20485', vendor: 'Suya Spot Lavington', customer: 'Dan K.', area: 'Lavington', stage: 'preparing', time: '9 min', timeTone: 'normal', paidWith: 'M-Pesa', attention: false },
  { id: 'KM-20491', vendor: 'Suya Spot Lavington', customer: 'Chidi E.', area: 'Lavington', stage: 'on-the-way', time: '12 min', timeTone: 'normal', paidWith: 'Points + KES', attention: false },
  { id: 'KM-20477', vendor: 'Suya Spot Lavington', customer: 'Mary W.', area: 'Hurlingham', stage: 'on-the-way', time: '16 min', timeTone: 'normal', paidWith: 'M-Pesa', attention: false },
  { id: 'KM-20483', vendor: 'Eko Market Kilimani', customer: 'Peter N.', area: 'Kilimani', stage: 'on-the-way', time: '21 min', timeTone: 'normal', paidWith: 'Card · KES', attention: false },
  { id: 'KM-20480', vendor: 'Kitchenette Nairobi', customer: 'Wanjiku S.', area: 'Kilimani', stage: 'on-the-way', time: '27 min', timeTone: 'normal', paidWith: 'KES wallet', attention: false },
  { id: 'KM-20486', vendor: 'Kitchenette Nairobi', vendorNote: 'Delivered 7:12 PM', customer: 'Ruth K.', area: 'Hurlingham', stage: 'delivered', time: 'Auto-confirms 8:12', timeTone: 'normal', paidWith: 'KES wallet', attention: false },
  { id: 'KM-20484', vendor: 'Mama Put Westlands', vendorNote: 'Delivered 7:05 PM', customer: 'Brian O.', area: 'Westlands', stage: 'delivered', time: 'Auto-confirms 8:05', timeTone: 'normal', paidWith: 'M-Pesa', attention: false },
  { id: 'KM-20482', vendor: 'Naija Foodstuff Hub', vendorNote: 'Delivered 6:58 PM', customer: 'Ngozi A.', area: 'Kileleshwa', stage: 'delivered', time: 'Auto-confirms 7:58', timeTone: 'normal', paidWith: 'Pay with Naira', attention: false },
  { id: 'KM-20479', vendor: 'Eko Market Kilimani', vendorNote: 'Delivered 6:51 PM', customer: 'Sam T.', area: 'Kilimani', stage: 'delivered', time: 'Auto-confirms 7:51', timeTone: 'normal', paidWith: 'Card · KES', attention: false },
  { id: 'KM-20476', vendor: 'Suya Spot Lavington', vendorNote: 'Delivered 6:44 PM', customer: 'Amina H.', area: 'Lavington', stage: 'delivered', time: 'Auto-confirms 7:44', timeTone: 'normal', paidWith: 'USDT', attention: false },
]

/**
 * Live orders, shared by both views (Team admin and Operations Manager) so the numbers agree.
 * Times are static text until the API is connected.
 */
export function useLiveOrders() {
  const orders = useState<LiveOrder[]>('live-orders', () => SAMPLE.map(order => ({ ...order })))

  const count = (stage: OrderStage) => orders.value.filter(order => order.stage === stage).length
  const attention = computed(() => orders.value.filter(order => order.attention))
  const late = (stage: OrderStage) => orders.value.filter(order => order.stage === stage && order.timeTone === 'warning').length

  /** Count cards (Team admin view). "Delivered today" is a sample total. */
  const stats = computed(() => ({
    notAccepted: count('new'),
    preparing: count('preparing'),
    preparingLate: late('preparing'),
    onTheWay: count('on-the-way'),
    onTheWayLate: late('on-the-way'),
    deliveredToday: 38, // TODO: connect API
    awaitingConfirm: count('delivered'),
  }))

  const tabs = computed(() => [
    { value: 'all' as const, label: 'All live', count: orders.value.length },
    { value: 'new' as const, label: 'Not accepted', count: count('new'), alert: true },
    { value: 'preparing' as const, label: 'Preparing', count: count('preparing') },
    { value: 'on-the-way' as const, label: 'On the way', count: count('on-the-way') },
    { value: 'delivered' as const, label: 'Awaiting confirm', count: count('delivered') },
  ])

  return { orders, attention, stats, tabs }
}
