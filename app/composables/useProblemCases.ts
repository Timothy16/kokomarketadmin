import type { AvatarTone } from '~/composables/useAdmins'
import type { ShopLogoInfo } from '~/composables/useShops'

export type CasesTab = 'decision' | 'shop' | 'approval' | 'closed'
export type CaseStatus = 'decision' | 'shop' | 'approval' | 'closed'
export type ShopSays = 'agrees' | 'disagrees' | 'waiting' | 'not-needed'
export type CaseDecision = 'full' | 'part' | 'none'
type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export interface ProblemCase {
  id: string
  problem: string
  detail: string
  order: string
  shop: string
  amount: number
  shopSays: ShopSays
  /** Hours the Shop has left to reply ("19 h left"). */
  hoursLeft?: number
  opened: string
  status: CaseStatus
}

export interface ApprovalEntry {
  caseId: string
  refund: number
  refundNote: string
  decidedBy: string
  sent: string
}

export interface ClosedCase {
  id: string
  problem: string
  detail: string
  order: string
  shop: string
  amount: number
  outcome: string
  outcomeTone: 'success' | 'danger' | 'ink'
  closedBy: string
}

/** One thing that can be refunded, in the refund check ("Party jollof tray (large)"). */
export interface RefundLine {
  id: string
  name: string
  sub: string
  amount: number
  image?: string
}

export interface CaseSide {
  name: string
  line: string
  quote: string
  photos: string[]
  rows: { label: string, value: string }[]
}

export interface CaseDetails {
  caseId: string
  customer: CaseSide & { tone: AvatarTone }
  shop: CaseSide & { logo: ShopLogoInfo, says: { label: string, tone: Tone } }
  /** What the customer paid for the problem item(s), and what the Shop gets for them. */
  customerPrice: number
  shopPrice: number
  partShare: number
  /** "Half spilled." before the part refund amounts. */
  partReason: string
  /** Full refund line: "Shop isn't paid for this item." */
  fullNote: string
  /** "Wrong order delivered. The Shop agrees." in the refund check. */
  summary: string
  paidWith: string
  wallet: { currency: 'KES' | 'NGN', rate: number }
  lines: RefundLine[]
}

export const SHOP_SAYS: Record<ShopSays, { label: string, tone: string }> = {
  'agrees': { label: 'Agrees · refund', tone: 'text-success' },
  'disagrees': { label: 'Disagrees · sealed', tone: 'text-danger' },
  'waiting': { label: 'Waiting', tone: 'text-warning' },
  'not-needed': { label: 'Not needed', tone: 'text-ink' },
}

// TODO: connect API. Sample data from the Problem cases design.
function sampleCases(): ProblemCase[] {
  return [
    { id: 'KC-1051', problem: 'Wrong order', detail: 'Got someone else\'s order', order: 'KM-20512', shop: 'Lagos Kitchen', amount: 12_400, shopSays: 'agrees', opened: '2 h ago', status: 'decision' },
    { id: 'KC-1042', problem: 'Missing item', detail: 'Beef suya not in the bag', order: 'KM-20481', shop: 'Kitchenette Nairobi', amount: 900, shopSays: 'agrees', opened: 'Yesterday', status: 'decision' },
    { id: 'KC-1038', problem: 'Damaged item', detail: 'Pepper soup spilled', order: 'KM-20419', shop: 'Suya Spot Lavington', amount: 1_200, shopSays: 'disagrees', opened: 'Yesterday', status: 'decision' },
    { id: 'KC-1047', problem: 'Didn\'t arrive', detail: 'Marked delivered, not received', order: 'KM-20470', shop: 'Kitchenette Nairobi', amount: 3_295, shopSays: 'waiting', hoursLeft: 19, opened: '5 h ago', status: 'shop' },
    { id: 'KC-1045', problem: 'Paid twice', detail: 'Card charged two times', order: 'KM-20490', shop: 'Mama Put Westlands', amount: 2_780, shopSays: 'not-needed', hoursLeft: 18, opened: '6 h ago', status: 'shop' },
  ]
}

function sampleApprovals(): ApprovalEntry[] {
  return [{ caseId: 'KC-1051', refund: 12_400, refundNote: 'Shop agrees · full refund', decidedBy: 'Amina C.', sent: '2 h ago' }]
}

function sampleClosed(): ClosedCase[] {
  return [
    { id: 'KC-1046', problem: 'Missing item', detail: '2 drinks not in the bag', order: 'KM-20466', shop: 'Eko Market Kilimani', amount: 600, outcome: 'Refunded · market wallet', outcomeTone: 'success', closedBy: 'Kevin O. · today' },
    { id: 'KC-1044', problem: 'Didn\'t arrive', detail: 'Rider went to the wrong gate', order: 'KM-20455', shop: 'Kitchenette Nairobi', amount: 2_400, outcome: 'Rider problem · shop paid in full', outcomeTone: 'ink', closedBy: 'Amina C. · today' },
    { id: 'KC-1043', problem: 'Wrong item', detail: 'Got fried rice, ordered jollof', order: 'KM-20449', shop: 'Mama Put Westlands', amount: 1_200, outcome: 'Refunded · market wallet', outcomeTone: 'success', closedBy: 'Amina C. · yesterday' },
    { id: 'KC-1041', problem: 'Damaged item', detail: 'Soup container leaked', order: 'KM-20437', shop: 'Suya Spot Lavington', amount: 1_000, outcome: 'No refund · sealed photo from shop', outcomeTone: 'danger', closedBy: 'James O. · yesterday' },
    { id: 'KC-1040', problem: 'Paid twice', detail: 'M-Pesa charged two times', order: 'KM-20431', shop: 'Naija Foodstuff Hub', amount: 1_850, outcome: 'Refunded · back to M-Pesa', outcomeTone: 'success', closedBy: 'Finance · yesterday' },
    { id: 'KC-1039', problem: 'Late delivery', detail: 'Arrived 50 min late', order: 'KM-20426', shop: 'Kitchenette Nairobi', amount: 150, outcome: 'Delivery fee refunded · wallet', outcomeTone: 'success', closedBy: 'Kevin O. · 9 Nov' },
    { id: 'KC-1037', problem: 'Missing item', detail: 'Puff-puff not in the bag', order: 'KM-20418', shop: 'Lagos Kitchen', amount: 400, outcome: 'Refunded · market wallet', outcomeTone: 'success', closedBy: 'Kevin O. · 9 Nov' },
    { id: 'KC-1035', problem: 'Wrong order', detail: 'Customer changed their mind', order: 'KM-20402', shop: 'Eko Market Kilimani', amount: 3_100, outcome: 'No refund · not a problem', outcomeTone: 'danger', closedBy: 'Amina C. · 9 Nov' },
  ]
}

/** Older closed cases this week, not in the sample list ("Showing 8 of 58"). */
const OLDER_CLOSED = 50

const DETAILS: CaseDetails[] = [
  {
    caseId: 'KC-1038',
    customer: {
      name: 'Grace Njeri',
      tone: 'purple',
      line: 'Order KM-20419 · reported 7:55 PM, 9 min after delivery',
      quote: 'The pepper soup lid was open and half of it spilled in the bag.',
      photos: ['/images/demo/case-1038-soup.jpg', '/images/demo/case-1038-bag.jpg'],
      rows: [
        { label: 'Item', value: 'Pepper soup (goat) · KSh 1,260' },
        { label: 'Past cases', value: 'None in 2 months' },
      ],
    },
    shop: {
      name: 'Suya Spot Lavington',
      logo: { initials: 'SUYA', tone: 'brown' },
      line: 'Replied 8:40 PM',
      says: { label: 'Doesn\'t agree', tone: 'danger' },
      quote: 'We seal every soup with tape. The rider says the bag was upright the whole way.',
      photos: ['/images/demo/case-1038-seal.jpg'],
      rows: [
        { label: 'Problem rate', value: '3.4% · higher than average' },
        { label: 'Damaged-item cases', value: '4 this month' },
      ],
    },
    customerPrice: 1_260,
    shopPrice: 1_200,
    partShare: 0.5,
    partReason: 'Half spilled.',
    fullNote: 'Shop isn\'t paid for this item.',
    summary: 'Damaged item. The Shop doesn\'t agree.',
    paidWith: 'KES wallet',
    wallet: { currency: 'KES', rate: 1 },
    lines: [{ id: 'soup', name: 'Pepper soup (goat)', sub: 'Suya Spot Lavington · KSh 1,260', amount: 1_260, image: '/images/demo/case-1038-soup.jpg' }],
  },
  {
    caseId: 'KC-1051',
    customer: {
      name: 'Ifeoma Daniels',
      tone: 'blue',
      line: 'Order KM-20512 · reported 6:40 PM, 4 min after delivery',
      quote: 'This isn\'t my order. I got someone else\'s bag with rice and stew.',
      photos: [],
      rows: [
        { label: 'Order', value: 'KSh 12,400 · 3 lines' },
        { label: 'Past cases', value: 'None in 3 months' },
      ],
    },
    shop: {
      name: 'Lagos Kitchen',
      logo: { initials: 'LAGOS', tone: 'dark' },
      line: 'Replied 6:52 PM',
      says: { label: 'Agrees', tone: 'success' },
      quote: 'Yes, two bags were swapped at pickup. Sorry about this.',
      photos: [],
      rows: [
        { label: 'Problem rate', value: '1.1% · below average' },
        { label: 'Wrong-order cases', value: '1 this month' },
      ],
    },
    customerPrice: 12_400,
    shopPrice: 10_900,
    partShare: 0.5,
    partReason: 'Some of it was right.',
    fullNote: 'Shop isn\'t paid for this order.',
    summary: 'Wrong order delivered. The Shop agrees.',
    paidWith: 'Card · Naira (GTBank)',
    wallet: { currency: 'NGN', rate: 11.2 },
    lines: [
      { id: 'jollof', name: 'Party jollof tray (large)', sub: 'Lagos Kitchen · KSh 8,400', amount: 8_400, image: '/images/demo/refund-jollof-tray.jpg' },
      { id: 'suya', name: 'Suya platter', sub: 'KSh 3,600', amount: 3_600, image: '/images/demo/refund-suya-platter.jpg' },
      { id: 'delivery', name: 'Delivery fee', sub: 'Shop\'s fee', amount: 400, image: '/images/demo/refund-delivery.jpg' },
    ],
  },
]

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
const shortName = (first: string, last: string) => `${first} ${last.charAt(0)}.`

/** Problem cases: customer complaints about an order, the Shop's reply and the admin's decision. */
export function useProblemCases() {
  const cases = useState<ProblemCase[]>('problem-cases', sampleCases)
  const approvals = useState<ApprovalEntry[]>('problem-case-approvals', sampleApprovals)
  const closed = useState<ClosedCase[]>('problem-cases-closed', sampleClosed)
  const { me } = useAdmins()

  const byId = (id: string) => cases.value.find(item => item.id === id)
  const detailsFor = (id: string) => DETAILS.find(item => item.caseId === id)

  const counts = computed(() => ({
    decision: cases.value.filter(item => item.status === 'decision').length,
    shop: cases.value.filter(item => item.status === 'shop').length,
    approval: approvals.value.length,
    closed: OLDER_CLOSED + closed.value.length,
  }))

  /** Customer gets / Shop is paid for a decision. */
  function split(details: CaseDetails, decision: CaseDecision) {
    if (decision === 'full') return { customer: details.customerPrice, shop: 0 }
    if (decision === 'none') return { customer: 0, shop: details.shopPrice }
    return {
      customer: Math.round(details.customerPrice * details.partShare),
      shop: Math.round(details.shopPrice * (1 - details.partShare)),
    }
  }

  function close(problemCase: ProblemCase, outcome: string, outcomeTone: ClosedCase['outcomeTone']) {
    cases.value = cases.value.filter(item => item.id !== problemCase.id)
    approvals.value = approvals.value.filter(item => item.caseId !== problemCase.id)
    const { status: _status, shopSays: _says, hoursLeft: _hours, opened: _opened, ...rest } = problemCase
    closed.value = [{ ...rest, outcome, outcomeTone, closedBy: `${shortName(me.value.firstName, me.value.lastName)} · today` }, ...closed.value]
  }

  async function closeWithoutRefund(id: string) {
    // TODO: connect API, e.g. $fetch(`/api/admin/cases/${id}/close`, { method: 'POST', body: { decision, note } })
    await wait(500)
    const problemCase = byId(id)
    if (problemCase) close(problemCase, 'No refund · shop paid in full', 'danger')
  }

  async function refundAndClose(id: string, walletLabel: string) {
    await wait(500)
    const problemCase = byId(id)
    if (problemCase) close(problemCase, `Refunded · ${walletLabel}`, 'success')
  }

  /** Refunds over the limit go to Approvals and to the "Waiting for approval" tab. */
  async function sendRefundForApproval(id: string, refund: number, refundNote: string) {
    const problemCase = byId(id)
    if (!problemCase) return
    const { addRequest } = useApprovals()
    await addRequest({
      kind: 'refund',
      label: `Refund · Problem case ${id}`,
      title: `${refundNote} · order ${problemCase.order}`,
      description: `${problemCase.problem}: ${problemCase.detail}. ${problemCase.shop}.`,
      amount: refund,
    })
    approvals.value = [
      { caseId: id, refund, refundNote, decidedBy: shortName(me.value.firstName, me.value.lastName), sent: 'Just now' },
      ...approvals.value.filter(item => item.caseId !== id),
    ]
    cases.value = cases.value.map(item => (item.id === id ? { ...item, status: 'approval' } : item))
  }

  async function approve(caseId: string) {
    await wait(500)
    const problemCase = byId(caseId)
    const wallet = detailsFor(caseId)?.wallet.currency === 'NGN' ? 'NGN wallet' : 'market wallet'
    if (problemCase) close(problemCase, `Refunded · ${wallet}`, 'success')
    else approvals.value = approvals.value.filter(item => item.caseId !== caseId)
  }

  async function sendBack(caseId: string, _note: string) {
    // TODO: connect API. The note is saved on the case for whoever decides next.
    await wait(400)
    approvals.value = approvals.value.filter(item => item.caseId !== caseId)
    cases.value = cases.value.map(item => (item.id === caseId ? { ...item, status: 'decision' } : item))
  }

  async function remind(_caseId: string) {
    // TODO: connect API. Sends the case again on the Shop's Complaints page, WhatsApp and SMS.
    await wait(400)
  }

  return {
    cases,
    approvals,
    closed,
    counts,
    byId,
    detailsFor,
    split,
    closeWithoutRefund,
    refundAndClose,
    sendRefundForApproval,
    approve,
    sendBack,
    remind,
    olderClosed: OLDER_CLOSED,
  }
}
