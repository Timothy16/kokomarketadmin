import type { AvatarTone } from '~/composables/useAdmins'

export type SupportTab = 'open' | 'mine' | 'calls' | 'resolved'
export type RequestStatus = 'new' | 'replied' | 'assigned' | 'resolved'
type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export interface SupportCustomer {
  id: string
  name: string
  /** "Tobi A." in the requests list. */
  short: string
  tag: string
  area: string
  phone: string
  tone: AvatarTone
}

export type ChatItem
  = | { kind: 'system', text: string }
    | { kind: 'customer', text: string, time: string }
    | { kind: 'admin', text: string, by: string, time: string }

export interface RequestOrder {
  id: string
  status: { label: string, tone: Tone }
  rows: { label: string, value: string }[]
}

export interface SupportRequest {
  id: string
  customerId: string
  message: string
  /** Line under the message: "Order KM-20490 · card", "No order". */
  orderNote: string
  channel: 'chat' | 'call'
  waitingMin: number
  status: RequestStatus
  /** First name of the admin or team it's with ("Achieng", "Payments"). */
  assignee?: string
  /** "from Get help on order KM-20481". */
  source?: string
  chat?: ChatItem[]
  order?: RequestOrder
  earlier?: { title: string, meta: string }[]
  /** Orders to choose from in Log a call ("About"). */
  callAbout?: string[]
}

export interface CustomerProfile {
  customerId: string
  email: string
  kyc: boolean
  kokosendSince: string
  marketSince: string
  counts: { orders: number, requests: number, problemCases: number, calls: number }
  orders: { id: string, date: string, shop: string, status: { label: string, tone: Tone }, paid: number }[]
  summary: { label: string, value: string, tone?: 'warning' }[]
  notes: { text: string, by: string, date: string }[]
}

export const CALL_TOPICS = [
  { value: 'payment', label: 'Payment or charge' },
  { value: 'late', label: 'Late order' },
  { value: 'wrong', label: 'Wrong or missing item' },
  { value: 'other', label: 'How to / other' },
] as const
export type CallTopic = typeof CALL_TOPICS[number]['value']

export const CALL_NEXT = [
  { value: 'solved', label: 'Solved on the call' },
  { value: 'payments', label: 'Send to Payments' },
  { value: 'problem', label: 'Open problem case' },
] as const
export type CallNext = typeof CALL_NEXT[number]['value']

export const BLOCK_REASONS = [
  { value: 'false-reports', label: 'Too many false reports' },
  { value: 'abusive', label: 'Abusive to riders or staff' },
  { value: 'fraud', label: 'Suspected fraud' },
  { value: 'other', label: 'Other' },
] as const
export type BlockReason = typeof BLOCK_REASONS[number]['value']

export const BLOCK_DURATIONS = [
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: 'review', label: 'Until we review' },
] as const
export type BlockDuration = typeof BLOCK_DURATIONS[number]['value']

/** Quick replies above the composer: the chip, and the text it puts in the reply. */
export const QUICK_REPLIES = [
  { label: 'It\'s on the way', text: 'Your order is on the way. The rider should reach you in a few minutes.' },
  { label: 'We\'ve refunded you', text: 'We\'ve refunded you to your Koko Market wallet. You can use it on your next order.' },
  { label: 'How refunds work', text: 'Refunds go to your Koko Market wallet straight away. If you\'d like it back to where you paid, just ask and finance sends it within 5 working days.' },
  { label: 'Report a problem from the order', text: 'If anything is wrong when it arrives, tap Report a problem on the order and we\'ll sort it out.' },
] as const

const nowTime = () => new Date().toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })

// TODO: connect API. Sample data from the Customer support design.
const CUSTOMERS: SupportCustomer[] = [
  { id: 'tobi-a', name: 'Tobi Adebayo', short: 'Tobi A.', tag: '@tobi.a', area: 'Lavington', phone: '+254 722 ••• 310', tone: 'green' },
  { id: 'gracen', name: 'Grace Njeri', short: 'Grace N.', tag: '@gracen', area: 'Westlands', phone: '+254 733 ••• 551', tone: 'purple' },
  { id: 'ade-b', name: 'Ade Bello', short: 'Ade B.', tag: '@ade.b', area: 'Kileleshwa', phone: '+254 711 ••• 204', tone: 'red' },
  { id: 'maryw', name: 'Mary Wambui', short: 'Mary W.', tag: '@maryw', area: 'Kilimani', phone: '+254 720 ••• 118', tone: 'blue' },
  { id: 'chidi', name: 'Chidi Eze', short: 'Chidi E.', tag: '@chidi', area: 'Lavington', phone: '+254 745 ••• 902', tone: 'amber' },
]

function sampleRequests(): SupportRequest[] {
  return [
    {
      id: 'KS-4471',
      customerId: 'tobi-a',
      message: 'My food has been on the way for almost an hour',
      orderNote: 'Order KM-20481',
      channel: 'chat',
      waitingMin: 38,
      status: 'new',
      source: 'from Get help on order KM-20481',
      chat: [
        { kind: 'system', text: 'Today · order KM-20481 · on the way 48 min' },
        { kind: 'customer', text: 'Hi, my food has been on the way for almost an hour. The app says it left at 7:31. Is it still coming?', time: '7:58 PM' },
        { kind: 'system', text: 'Kevin (Live orders) called Kitchenette at 7:58 PM · rider stuck at Yaya junction' },
        { kind: 'admin', text: 'Hi Tobi, sorry about the wait. We just spoke to Kitchenette. Their rider is stuck in traffic at Yaya junction and should reach you in about 10 minutes.', by: 'Achieng', time: '8:01 PM' },
        { kind: 'customer', text: 'OK thanks. If it\'s cold can I get something back?', time: '8:02 PM' },
      ],
      order: {
        id: 'KM-20481',
        status: { label: 'On the way', tone: 'info' },
        rows: [
          { label: 'Shop', value: 'Kitchenette Nairobi' },
          { label: 'Left store', value: '7:31 PM' },
          { label: 'Paid', value: 'KSh 2,435 · KES wallet' },
          { label: 'Points used', value: '1,250' },
        ],
      },
      earlier: [
        { title: 'Refund for missing jollof', meta: 'KS-4302 · Sat · resolved' },
        { title: 'Change delivery address', meta: 'KS-4011 · 28 Oct · resolved' },
      ],
      callAbout: ['Order KM-20481 · Kitchenette Nairobi · KES wallet', 'No order'],
    },
    {
      id: 'KS-4469',
      customerId: 'gracen',
      message: 'I was charged twice for one order',
      orderNote: 'Order KM-20490 · card',
      channel: 'call',
      waitingMin: 31,
      status: 'new',
      callAbout: ['Order KM-20490 · Mama Put Westlands · Card (KES)', 'No order'],
    },
    {
      id: 'KS-4466',
      customerId: 'ade-b',
      message: 'Store says palm oil is out. What happens now?',
      orderNote: 'Order KM-20496',
      channel: 'chat',
      waitingMin: 12,
      status: 'replied',
      source: 'from Get help on order KM-20496',
      chat: [
        { kind: 'system', text: 'Today · order KM-20496 · preparing' },
        { kind: 'customer', text: 'Store says palm oil is out. What happens now?', time: '8:10 PM' },
        { kind: 'admin', text: 'Hi Ade, the store will remove the palm oil from your order and the money goes back to your Koko Market wallet.', by: 'Achieng', time: '8:14 PM' },
      ],
      order: {
        id: 'KM-20496',
        status: { label: 'Preparing', tone: 'warning' },
        rows: [
          { label: 'Shop', value: 'Naija Foodstuff Hub' },
          { label: 'Paid', value: 'KSh 3,600 · M-Pesa' },
        ],
      },
      callAbout: ['Order KM-20496 · Naija Foodstuff Hub · M-Pesa (KES)', 'No order'],
    },
    {
      id: 'KS-4462',
      customerId: 'maryw',
      message: 'How do I pay with USDT?',
      orderNote: 'No order',
      channel: 'chat',
      waitingMin: 8,
      status: 'replied',
      source: 'from Help in the app',
      chat: [
        { kind: 'customer', text: 'How do I pay with USDT?', time: '8:14 PM' },
        { kind: 'admin', text: 'Hi Mary, at checkout choose Kokosend wallet, then pick USDT.', by: 'Achieng', time: '8:16 PM' },
      ],
      callAbout: ['No order'],
    },
    {
      id: 'KS-4458',
      customerId: 'chidi',
      message: 'Can I change my delivery address?',
      orderNote: 'Order KM-20491',
      channel: 'call',
      waitingMin: 4,
      status: 'assigned',
      assignee: 'Achieng',
      callAbout: ['Order KM-20491 · Lagos Kitchen · M-Pesa (KES)', 'No order'],
    },
  ]
}

const PROFILES: CustomerProfile[] = [
  {
    customerId: 'tobi-a',
    email: 'tobi.a@gmail.com',
    kyc: true,
    kokosendSince: 'Mar 2025',
    marketSince: '3 Nov',
    counts: { orders: 9, requests: 3, problemCases: 1, calls: 2 },
    orders: [
      { id: 'KM-20481', date: 'Today', shop: 'Kitchenette Nairobi', status: { label: 'On the way', tone: 'info' }, paid: 2_435 },
      { id: 'KM-20402', date: 'Mon', shop: 'Naija Foodstuff Hub', status: { label: 'Completed', tone: 'success' }, paid: 3_250 },
      { id: 'KM-20366', date: 'Sun', shop: 'Suya Spot Lavington', status: { label: 'Completed', tone: 'success' }, paid: 1_195 },
      { id: 'KM-20311', date: 'Sat', shop: 'Kitchenette Nairobi', status: { label: 'Refunded', tone: 'danger' }, paid: 1_890 },
      { id: 'KM-20288', date: 'Fri', shop: 'Mama Put Westlands', status: { label: 'Completed', tone: 'success' }, paid: 2_780 },
      { id: 'KM-20201', date: '28 Oct', shop: 'Kitchenette Nairobi', status: { label: 'Completed', tone: 'success' }, paid: 2_050 },
    ],
    summary: [
      { label: 'Orders', value: '9 · KSh 21,480' },
      { label: 'Usually pays with', value: 'KES wallet · M-Pesa' },
      { label: 'Points', value: '1,250', tone: 'warning' },
      { label: 'Refunds', value: '1 · KSh 1,890' },
      { label: 'Main address', value: 'Lavington Green' },
    ],
    notes: [{ text: 'Prefers calls, not chat. Gate code changes weekly, ask at handover.', by: 'Achieng Odhiambo', date: '1 Nov' }],
  },
]

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const waitingTone = (minutes: number) => (minutes >= 30 ? 'text-danger' : minutes >= 10 ? 'text-warning' : 'text-ink')

/** Customer support: requests from the app and calls, a request's chat, and a customer's page. */
export function useSupport() {
  const requests = useState<SupportRequest[]>('support-requests', sampleRequests)
  const blocked = useState<string[]>('support-blocked', () => [])
  const { me } = useAdmins()

  const customerById = (id: string) => CUSTOMERS.find(customer => customer.id === id)
  const profileFor = (id: string) => PROFILES.find(profile => profile.customerId === id)
  const requestById = (id: string) => requests.value.find(request => request.id === id)

  const statusOf = (request: SupportRequest): { label: string, tone: Tone } => {
    if (request.status === 'new') return { label: 'New', tone: 'danger' }
    if (request.status === 'replied') return { label: 'Replied', tone: 'info' }
    if (request.status === 'resolved') return { label: 'Resolved', tone: 'success' }
    return { label: `With ${request.assignee}`, tone: 'warning' }
  }

  // KPI cards and tab counts from the design. TODO: connect API.
  const stats = { open: 7, overThirty: 2, firstReplyMin: 6, calls: 18, callsIn: 14, callsOut: 4, toProblemCases: 3 }
  const tabCounts = { open: 7, mine: 3, calls: 18, resolved: 42 }

  function update(id: string, change: Partial<SupportRequest>) {
    requests.value = requests.value.map(request => (request.id === id ? { ...request, ...change } : request))
  }

  async function assignToMe(id: string) {
    // TODO: connect API, e.g. $fetch(`/api/admin/support/${id}/assign`, { method: 'POST' })
    await wait(400)
    update(id, { status: 'assigned', assignee: me.value.firstName })
  }

  async function resolve(id: string) {
    await wait(400)
    update(id, { status: 'resolved' })
  }

  async function reply(id: string, text: string) {
    await wait(300)
    const request = requestById(id)
    if (!request) return
    update(id, {
      chat: [...(request.chat ?? []), { kind: 'admin', text, by: me.value.firstName, time: nowTime() }],
      status: request.status === 'new' ? 'replied' : request.status,
    })
  }

  async function saveCall(requestId: string | null, next: CallNext) {
    // TODO: connect API. The call, topic and note are saved to the customer's Calls.
    await wait(500)
    if (!requestId) return
    if (next === 'solved') update(requestId, { status: 'resolved' })
    else update(requestId, { status: 'assigned', assignee: next === 'payments' ? 'Payments' : 'Problem cases' })
  }

  async function sendBlock(customer: SupportCustomer, reason: BlockReason, duration: BlockDuration, evidence: string) {
    const { addRequest } = useApprovals()
    const why = BLOCK_REASONS.find(option => option.value === reason)!.label
    const howLong = BLOCK_DURATIONS.find(option => option.value === duration)!.label
    await addRequest({
      kind: 'suspend',
      label: 'Block customer',
      title: `Block ${customer.name} from Koko Market · ${howLong.toLowerCase()}`,
      description: `${why}. ${evidence.trim()}`,
      amount: null,
    })
    blocked.value = [...blocked.value, customer.id]
  }

  return {
    requests,
    blocked,
    customerById,
    profileFor,
    requestById,
    statusOf,
    stats,
    tabCounts,
    assignToMe,
    resolve,
    reply,
    saveCall,
    sendBlock,
  }
}
