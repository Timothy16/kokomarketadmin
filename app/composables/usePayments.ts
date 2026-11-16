export type PaymentsTab = 'all' | 'problems' | 'refunds' | 'matching' | 'reports'
export type RefundsView = 'requests' | 'credits' | 'done'
export type PayMethod = 'balance' | 'mpesa' | 'card' | 'naira' | 'usdt' | 'usdc' | 'points' | 'gtbank' | 'kokosend'
export type PaymentStatus = 'confirmed' | 'pending' | 'twice' | 'short' | 'expired'
type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'duplicate'

export interface Payment {
  order: string
  time: string
  customer: string
  method: PayMethod
  methodLabel: string
  amount: number
  status: PaymentStatus
  /** Extra word on the tag: "11 min" (pending), "₦6,040" (short). */
  statusNote?: string
  reference: string
  referenceNote?: string
  /** Set once an admin settles a problem here, e.g. "Extra refunded". */
  settled?: string
}

export interface MethodTotal {
  method: PayMethod
  label: string
  value: string
  note: string
  alert: boolean
}

export type RefundRequestStatus = 'to-pay' | 'needs-approval' | 'sent-auto' | 'paid' | 'rejected'

export interface RefundRequest {
  id: string
  customer: string
  asked: string
  order: string
  amount: number
  method: PayMethod
  backTo: string
  backToNote: string
  status: RefundRequestStatus
  /** What the customer receives, in the currency it goes back in. */
  theyGet: string
  /** Drawer: "Send in Naira · 1 KES = ₦11.20". */
  sendLabel: string
  sendTo: { label: string, value: string }[]
  checks: string[]
  reference?: string
}

export type CreditStatus = 'waiting' | 'completed' | 'processing' | 'failed'

export interface WalletCredit {
  id: string
  order: string
  why: string
  whyNote: string
  amount: string
  goesTo: string
  status: CreditStatus
  by: string
}

export interface MatchingMethod {
  method: PayMethod
  label: string
  partnerSays: string
  matched: number
  notMatched: number
}

export interface Unmatched {
  reference: string
  method: PayMethod
  methodLabel: string
  whatWeSee: string
  amount: string
}

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string, tone: Tone }> = {
  confirmed: { label: 'Confirmed', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  twice: { label: 'Paid twice', tone: 'duplicate' },
  short: { label: 'Short', tone: 'danger' },
  expired: { label: 'Expired', tone: 'neutral' },
}

export const REQUEST_STATUS: Record<RefundRequestStatus, { label: string, tone: Tone }> = {
  'to-pay': { label: 'To pay', tone: 'warning' },
  'needs-approval': { label: 'Needs approval', tone: 'warning' },
  'sent-auto': { label: 'Sent · automatic', tone: 'success' },
  'paid': { label: 'Paid', tone: 'success' },
  'rejected': { label: 'Rejected', tone: 'neutral' },
}

export const CREDIT_STATUS: Record<CreditStatus, { label: string, tone: Tone }> = {
  waiting: { label: 'Waiting approval', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
  processing: { label: 'Processing', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
}

// TODO: connect API. Everything below is sample data from the Payments & reports design.
const PAYMENTS: Payment[] = [
  { order: 'KM-20512', time: '8:41 PM', customer: 'Femi O.', method: 'card', methodLabel: 'Card · NGN', amount: 12_400, status: 'confirmed', reference: 'CKO-9QX2-114', referenceNote: '₦138,880 at 11.20' },
  { order: 'KM-20495', time: '8:30 PM', customer: 'Mary W.', method: 'usdt', methodLabel: 'USDT · TRC-20', amount: 1_890, status: 'pending', statusNote: '11 min', reference: '0×7f3...a91c', referenceNote: '14.65 USDT at 129' },
  { order: 'KM-20490', time: '8:12 PM', customer: 'Grace N.', method: 'card', methodLabel: 'Card · KES', amount: 2_780, status: 'twice', reference: 'CKO-8PL1-902 ×2' },
  { order: 'KM-20488', time: '7:58 PM', customer: 'Ade B.', method: 'naira', methodLabel: 'Pay with Naira', amount: 2_335, status: 'short', statusNote: '₦6,040', reference: 'WMA-55120-88', referenceNote: '₦20,000 of ₦26,152' },
  { order: 'KM-20486', time: '7:46 PM', customer: 'Ruth K.', method: 'mpesa', methodLabel: 'M-Pesa', amount: 1_460, status: 'confirmed', reference: 'SKV9H2Q7LM' },
  { order: 'KM-20481', time: '7:02 PM', customer: 'Tobi A.', method: 'balance', methodLabel: 'Balance · KES', amount: 2_310, status: 'confirmed', reference: 'KSP-7Q2M-48XK', referenceNote: '+ 1,250 points' },
  { order: 'KM-20477', time: '6:48 PM', customer: 'Mary W.', method: 'mpesa', methodLabel: 'M-Pesa', amount: 2_620, status: 'expired', reference: '—', referenceNote: 'Prompt not answered' },
]

export const METHOD_TOTALS: MethodTotal[] = [
  { method: 'balance', label: 'Balance', value: 'KSh 212k', note: '81 payments', alert: false },
  { method: 'mpesa', label: 'M-Pesa', value: 'KSh 118k', note: '47 · 1 expired', alert: true },
  { method: 'card', label: 'Card', value: 'KSh 64k', note: '22 · 1 twice', alert: true },
  { method: 'naira', label: 'Naira', value: '₦488k', note: '14 · 1 short', alert: true },
  { method: 'usdt', label: 'USDT', value: 'KSh 31k', note: '9 · 1 pending', alert: true },
  { method: 'usdc', label: 'USDC', value: 'KSh 12k', note: '4', alert: false },
  { method: 'points', label: 'Points', value: 'KSh 9.1k', note: '63 used', alert: false },
]

/** The paid-twice check on KM-20490 (the only payment problem designed so far). */
export const DUPLICATE = {
  order: 'KM-20490',
  sub: 'Grace Njeri · Card (KES) · Mama Put Westlands',
  charges: [
    { amount: 2_780, time: '8:12:04 PM', ref: 'CKO-8PL1-902-A · linked to the order', used: true },
    { amount: 2_780, time: '8:12:19 PM', ref: 'CKO-8PL1-902-B · 15 s later, same card', used: false },
  ],
  extra: 2_780,
  wallet: 'Grace\'s KES wallet',
  supportRequest: 'KS-4469',
  log: [
    { time: '8:31 PM', text: 'Flagged automatically: same card, same amount within 60 s' },
    { time: '8:40 PM', text: 'Achieng sent from Support (KS-4469)' },
    { time: '8:52 PM', text: 'Brian checked with card partner' },
  ],
}

const REQUESTS: RefundRequest[] = [
  {
    id: 'RR-118', customer: 'Ade Bello', asked: '5:12 PM', order: 'KM-20441', amount: 2_640, method: 'gtbank',
    backTo: 'GTBank ••• 4471', backToNote: 'Pay with Naira · ADEBAYO BELLO', status: 'to-pay', theyGet: '₦29,568',
    sendLabel: 'Send in Naira · 1 KES = ₦11.20',
    sendTo: [
      { label: 'Bank', value: 'GTBank' },
      { label: 'Account', value: '0123 4471' },
      { label: 'Name', value: 'ADEBAYO BELLO' },
      { label: 'Paid with', value: 'Pay with Naira · 6 Nov, 1:14 PM' },
    ],
    checks: ['Same account that paid for KM-20441', 'Name matches Kokosend ID check', 'KSh 2,640 held from their market wallet'],
  },
  {
    id: 'RR-117', customer: 'Mary Wanjiku', asked: '4:40 PM', order: 'KM-20430', amount: 1_200, method: 'mpesa',
    backTo: 'M-Pesa +254 722 ••• 310', backToNote: 'Same number that paid', status: 'to-pay', theyGet: 'KSh 1,200',
    sendLabel: 'Send in KES',
    sendTo: [
      { label: 'M-Pesa number', value: '+254 722 ••• 310' },
      { label: 'Name', value: 'MARY WANJIKU' },
      { label: 'Paid with', value: 'M-Pesa · 5 Nov, 7:20 PM' },
    ],
    checks: ['Same number that paid for KM-20430', 'Name matches Kokosend ID check', 'KSh 1,200 held from their market wallet'],
  },
  {
    id: 'RR-116', customer: 'Chidi Eze', asked: '3:05 PM', order: 'KM-20412', amount: 12_400, method: 'usdt',
    backTo: 'USDT · TRC20 T9x•••4Qa', backToNote: 'Same wallet that paid', status: 'needs-approval', theyGet: '95.6 USDT',
    sendLabel: 'Send in USDT · 1 USDT = KSh 129.70',
    sendTo: [
      { label: 'Network', value: 'TRC20' },
      { label: 'Wallet', value: 'T9x•••4Qa' },
      { label: 'Paid with', value: 'USDT · 4 Nov, 9:02 PM' },
    ],
    checks: ['Same wallet that paid for KM-20412', 'Name matches Kokosend ID check', 'KSh 12,400 held from their market wallet'],
  },
  {
    id: 'RR-115', customer: 'Ruth Kamau', asked: '2:30 PM', order: 'KM-20398', amount: 880, method: 'kokosend',
    backTo: 'Kokosend KES wallet', backToNote: 'Paid from Kokosend wallet', status: 'sent-auto', theyGet: 'KSh 880',
    sendLabel: 'Back to Kokosend KES wallet',
    sendTo: [
      { label: 'Wallet', value: 'Kokosend KES wallet' },
      { label: 'Paid with', value: 'Kokosend balance · 3 Nov, 6:10 PM' },
    ],
    checks: ['Paid from their Kokosend wallet, so it went back there', 'KSh 880 taken from their market wallet'],
    reference: 'KSP-RR115-AUTO',
  },
  // Done before today (sample).
  {
    id: 'RR-114', customer: 'Kevin Otieno', asked: 'Yesterday', order: 'KM-20377', amount: 1_640, method: 'mpesa',
    backTo: 'M-Pesa +254 711 ••• 902', backToNote: 'Same number that paid', status: 'paid', theyGet: 'KSh 1,640',
    sendLabel: 'Send in KES',
    sendTo: [{ label: 'M-Pesa number', value: '+254 711 ••• 902' }, { label: 'Name', value: 'KEVIN OTIENO' }],
    checks: ['Same number that paid for KM-20377', 'KSh 1,640 held from their market wallet'],
    reference: 'SKT4M8Q2PL',
  },
  {
    id: 'RR-113', customer: 'Funke Adeyemi', asked: 'Yesterday', order: 'KM-20361', amount: 3_150, method: 'gtbank',
    backTo: 'GTBank ••• 2290', backToNote: 'Pay with Naira · FUNKE ADEYEMI', status: 'paid', theyGet: '₦35,280',
    sendLabel: 'Send in Naira · 1 KES = ₦11.20',
    sendTo: [{ label: 'Bank', value: 'GTBank' }, { label: 'Account', value: '0098 2290' }, { label: 'Name', value: 'FUNKE ADEYEMI' }],
    checks: ['Same account that paid for KM-20361', 'KSh 3,150 held from their market wallet'],
    reference: 'GTB-2511-40217',
  },
]

const CREDITS: WalletCredit[] = [
  { id: 'RF-311', order: 'KM-20512', why: 'Wrong order', whyNote: 'Case KC-1051', amount: 'KSh 12,400', goesTo: 'NGN wallet · ₦138,880', status: 'waiting', by: 'Brian M.' },
  { id: 'RF-310', order: 'KM-20490', why: 'Paid twice', whyNote: 'Extra card charge', amount: 'KSh 2,780', goesTo: 'KES wallet', status: 'completed', by: 'Brian M.' },
  { id: 'RF-309', order: 'KM-20419', why: 'Damaged · 50%', whyNote: 'Case KC-1038', amount: 'KSh 630', goesTo: 'KES wallet', status: 'completed', by: 'James O.' },
  { id: 'RF-308', order: 'KM-20488', why: 'Short Naira payment', whyNote: 'Paid ₦20,000', amount: '₦20,000', goesTo: 'NGN wallet', status: 'processing', by: 'Auto' },
  { id: 'RF-307', order: 'KM-20455', why: 'Shop declined', whyNote: 'Auto refund', amount: 'KSh 1,890', goesTo: 'USD wallet · 14.65 USDT', status: 'processing', by: 'Auto' },
  { id: 'RF-306', order: 'KM-20398', why: 'Not accepted in 5 min', whyNote: 'Auto refund', amount: 'KSh 3,190', goesTo: 'USD wallet · 24.73 USDC', status: 'failed', by: 'Auto' },
  { id: 'RF-305', order: 'KM-20481', why: 'Missing item', whyNote: 'Case KC-1042', amount: 'KSh 945', goesTo: 'KES wallet', status: 'completed', by: 'Achieng O.' },
]

export const CREDIT_STATS = { refundedToday: 'KSh 21.6k', refundsToday: 9, waitingAmount: 'KSh 12,400' }

export const MATCHING = {
  day: 'Yesterday · Mon 3 Nov',
  checkedAt: 'Checked automatically at 6:00 AM',
  methods: [
    { method: 'balance', label: 'Kokosend balance', partnerSays: 'KSh 241k', matched: 92, notMatched: 0 },
    { method: 'mpesa', label: 'M-Pesa', partnerSays: 'KSh 133k', matched: 51, notMatched: 1 },
    { method: 'card', label: 'Card', partnerSays: 'KSh 70k', matched: 24, notMatched: 0 },
    { method: 'naira', label: 'Pay with Naira', partnerSays: '₦512k', matched: 15, notMatched: 1 },
    { method: 'usdt', label: 'USDT', partnerSays: 'KSh 36k', matched: 11, notMatched: 0 },
    { method: 'usdc', label: 'USDC', partnerSays: 'KSh 9k', matched: 3, notMatched: 0 },
    { method: 'points', label: 'Points', partnerSays: '63 uses', matched: 63, notMatched: 0 },
  ] satisfies MatchingMethod[],
  payouts: { sent: 'KSh 198,300', confirmed: 'KSh 171,000', failed: 'KSh 27,300' },
}

const UNMATCHED: Unmatched[] = [
  { reference: 'SKX2L8P4QZ', method: 'mpesa', methodLabel: 'M-Pesa', whatWeSee: 'Paid to PayBill with the wrong account number', amount: 'KSh 1,460' },
  { reference: 'WMA-55188-02', method: 'naira', methodLabel: 'Naira', whatWeSee: 'Transfer to an order account after it was cancelled', amount: '₦26,040' },
]

export const REPORT = {
  stats: [
    { label: 'Customers paid · 30 days', value: 'KSh 11.4M', note: '+31% vs last 30', noteTone: 'success' as const },
    { label: 'Koko earned', value: 'KSh 684k', note: '5% + marketplace fees' },
    { label: 'Partner costs', value: 'KSh 96k', note: 'M-Pesa, card, crypto, SMS' },
    { label: 'Refunds', value: '2.1%', note: 'KSh 239k' },
    { label: 'Repeat buyers', value: '46%', note: 'Ordered 2+ times' },
  ],
  // Last 14 days, oldest first. Koko earned is in KSh.
  days: [
    { day: '3 Nov', orders: 312, earned: 19_400 },
    { day: '4 Nov', orders: 326, earned: 19_900 },
    { day: '5 Nov', orders: 316, earned: 19_600 },
    { day: '6 Nov', orders: 344, earned: 20_800 },
    { day: '7 Nov', orders: 358, earned: 21_700 },
    { day: '8 Nov', orders: 352, earned: 21_300 },
    { day: '9 Nov', orders: 380, earned: 22_900 },
    { day: '10 Nov', orders: 374, earned: 22_400 },
    { day: '11 Nov', orders: 398, earned: 23_700 },
    { day: '12 Nov', orders: 420, earned: 24_600 },
    { day: '13 Nov', orders: 410, earned: 24_200 },
    { day: '14 Nov', orders: 434, earned: 25_300 },
    { day: '15 Nov', orders: 452, earned: 26_200 },
    { day: '16 Nov', orders: 474, earned: 27_100 },
  ],
  topShops: [
    { name: 'Kitchenette', amount: 2.9 },
    { name: 'Mama Put', amount: 2.0 },
    { name: 'Naija Foodstuff', amount: 1.8 },
    { name: 'Suya Spot', amount: 1.3 },
    { name: 'Eko Market', amount: 0.6 },
  ],
  downloads: [
    { id: 'orders', title: 'Orders', sub: 'Every order with Shop, customer area, status, times' },
    { id: 'payments', title: 'Payments and refunds', sub: 'Method, provider reference, rate used, refund destination' },
    { id: 'earnings', title: 'Koko earnings', sub: '5% and marketplace fee per order, partner cost, points paid by Koko' },
  ],
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export function usePayments() {
  const payments = useState<Payment[]>('payments', () => PAYMENTS.map(payment => ({ ...payment })))
  const requests = useState<RefundRequest[]>('refund-requests', () => REQUESTS.map(request => ({ ...request })))
  const unmatched = useState<Unmatched[]>('payments-unmatched', () => UNMATCHED.map(item => ({ ...item })))
  const credits = CREDITS
  const { resolve } = useSupport()

  const problems = computed(() => payments.value.filter(payment => payment.status !== 'confirmed'))
  const openRequests = computed(() => requests.value.filter(request => !['paid', 'rejected'].includes(request.status)))
  const doneRequests = computed(() => requests.value.filter(request => ['paid', 'rejected'].includes(request.status)))

  // Refunds tab count: requests someone has to act on, plus wallet credits not finished yet.
  const refundsCount = computed(() =>
    requests.value.filter(request => request.status === 'to-pay' || request.status === 'needs-approval').length
    + credits.filter(credit => credit.status === 'waiting' || credit.status === 'processing').length)

  const creditCounts = {
    waiting: credits.filter(credit => credit.status === 'waiting').length,
    processing: credits.filter(credit => credit.status === 'processing').length,
    failed: credits.filter(credit => credit.status === 'failed').length,
  }

  const paymentByOrder = (order: string) => payments.value.find(payment => payment.order === order)
  const requestById = (id: string) => requests.value.find(request => request.id === id)

  function settle(order: string, note: string) {
    const payment = paymentByOrder(order)
    if (payment) Object.assign(payment, { status: 'confirmed', settled: note })
  }

  // TODO: connect API.
  async function refundExtra() {
    await wait(500)
    settle(DUPLICATE.order, 'Extra refunded')
    await resolve(DUPLICATE.supportRequest)
  }

  async function notDuplicate() {
    await wait(400)
    settle(DUPLICATE.order, 'Not a duplicate')
  }

  async function markPaid(id: string, reference: string) {
    await wait(500)
    const request = requestById(id)
    if (request) Object.assign(request, { status: 'paid', reference })
  }

  async function reject(id: string) {
    await wait(400)
    const request = requestById(id)
    if (request) request.status = 'rejected'
  }

  async function refundUnmatched(reference: string) {
    await wait(400)
    unmatched.value = unmatched.value.filter(item => item.reference !== reference)
  }

  return {
    payments, problems, requests, openRequests, doneRequests, refundsCount, credits, creditCounts, unmatched,
    paymentByOrder, requestById, refundExtra, notDuplicate, markPaid, reject, refundUnmatched,
  }
}
