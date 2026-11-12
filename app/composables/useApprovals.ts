export type ApprovalKind = 'refund' | 'payout' | 'suspend' | 'fee'
export type ApprovalStatus = 'waiting' | 'approved' | 'rejected'

export interface ApprovalRequest {
  id: string
  kind: ApprovalKind
  /** Small capitals line: "Refund · Problem case KC-1051". */
  label: string
  title: string
  description: string
  /** KSh, or null when there is no amount ("—"). */
  amount: number | null
  askedBy: string // admin username
  askedAt: string // ISO
  status: ApprovalStatus
  decidedBy?: string
  decidedAt?: string
  reason?: string
}

/** "What needs approval" panel, in the design's order. */
export const APPROVAL_RULES = [
  { action: 'Refund over KSh 10,000', module: 'Payments' },
  { action: 'Releasing a payout run', module: 'Payouts' },
  { action: 'Suspending a shop', module: 'Shops' },
  { action: 'Changing fees or the 5%', module: 'Settings' },
  { action: 'Removing an admin', module: 'Admins' },
] as const

function sampleRequests(): ApprovalRequest[] {
  return [
    {
      id: 'r1',
      kind: 'refund',
      label: 'Refund · Problem case KC-1051',
      title: 'Full refund to customer · order KM-20512',
      description: 'Wrong order delivered. Shop agrees. Paid with card (NGN).',
      amount: 12_400,
      askedBy: 'brian.mutua',
      askedAt: minutesAgo(12),
      status: 'waiting',
    },
    {
      id: 'r2',
      kind: 'payout',
      label: 'Payout run',
      title: 'Today\'s 6 PM payout · 11 shops',
      description: 'All orders confirmed. 1 shop has a failed bank payout from yesterday.',
      amount: 214_600,
      askedBy: 'faith.wanjiru',
      askedAt: minutesAgo(30),
      status: 'waiting',
    },
    {
      id: 'r3',
      kind: 'suspend',
      label: 'Suspend shop',
      title: 'Suspend Suya Spot Lavington',
      description: '3 missed orders today and no answer on WhatsApp or phone.',
      amount: null,
      askedBy: 'kevin.otieno',
      askedAt: minutesAgo(65),
      status: 'waiting',
    },
    {
      id: 'r4',
      kind: 'fee',
      label: 'Change a fee',
      title: 'Delivery fee cap for Westlands',
      description: 'Raise the max delivery fee shops can set from KSh 400 to KSh 500.',
      amount: 500,
      askedBy: 'achieng.odhiambo',
      askedAt: minutesAgo(24 * 60),
      status: 'waiting',
    },
    // Done (not in the design; sample for the Done tab)
    {
      id: 'r0',
      kind: 'payout',
      label: 'Payout run',
      title: 'This morning\'s payout · 9 shops',
      description: 'All orders confirmed.',
      amount: 198_300,
      askedBy: 'faith.wanjiru',
      askedAt: minutesAgo(90),
      status: 'approved',
      decidedBy: 'martin.koko',
      decidedAt: minutesAgo(70),
    },
    {
      id: 'r00',
      kind: 'refund',
      label: 'Refund · Problem case KC-1047',
      title: 'Full refund to customer · order KM-20431',
      description: 'Customer says the food was cold. Shop disagrees and has photos.',
      amount: 15_800,
      askedBy: 'brian.mutua',
      askedAt: minutesAgo(5 * 60),
      status: 'rejected',
      decidedBy: 'james.oyewale',
      decidedAt: minutesAgo(4 * 60),
      reason: 'Shop photos show the order was fine. Offer a KSh 500 voucher instead.',
    },
  ]
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/** Requests for big actions, approved by the Super admin or an Operations Manager. */
export function useApprovals() {
  // TODO: connect API. Sample requests from the design.
  const requests = useState<ApprovalRequest[]>('approvals', sampleRequests)
  const { me } = useAdmins()

  const waiting = computed(() => requests.value.filter(request => request.status === 'waiting'))
  const done = computed(() =>
    requests.value
      .filter(request => request.status !== 'waiting')
      .sort((a, b) => (b.decidedAt ?? '').localeCompare(a.decidedAt ?? '')),
  )

  async function decide(id: string, status: 'approved' | 'rejected', reason = '') {
    // TODO: connect API, e.g. $fetch(`/api/admin/approvals/${id}`, { method: 'POST', body: { status, reason } })
    await wait(500)
    requests.value = requests.value.map(request => (request.id === id
      ? { ...request, status, decidedBy: me.value.username, decidedAt: new Date().toISOString(), reason: reason.trim() || undefined }
      : request))
  }

  /** A big action someone asked for (e.g. a refund over KSh 10,000 from Cancel order). */
  async function addRequest(request: Omit<ApprovalRequest, 'id' | 'askedBy' | 'askedAt' | 'status'>) {
    // TODO: connect API, e.g. $fetch('/api/admin/approvals', { method: 'POST', body: request })
    await wait(500)
    requests.value = [
      { ...request, id: `r${Date.now()}`, askedBy: me.value.username, askedAt: new Date().toISOString(), status: 'waiting' },
      ...requests.value,
    ]
  }

  return { requests, waiting, done, decide, addRequest }
}

/** Approvals page: Waiting/Done tab and the approve / reject dialog. */
export function useApprovalsPage() {
  const { waiting, done, decide } = useApprovals()
  const { show: toast } = useToast()

  const tab = ref<'waiting' | 'done'>('waiting')
  const list = computed(() => (tab.value === 'waiting' ? waiting.value : done.value))

  const dialogOpen = ref(false)
  const action = ref<'approve' | 'reject'>('approve')
  const current = ref<ApprovalRequest | null>(null)
  const reason = ref('')
  const pending = ref(false)

  function ask(request: ApprovalRequest, kind: 'approve' | 'reject') {
    current.value = request
    action.value = kind
    reason.value = ''
    dialogOpen.value = true
  }

  async function confirm() {
    const request = current.value
    if (!request || pending.value) return
    pending.value = true
    try {
      await decide(request.id, action.value === 'approve' ? 'approved' : 'rejected', reason.value)
      dialogOpen.value = false
      toast(action.value === 'approve' ? `Approved: ${request.title}.` : `Rejected: ${request.title}.`)
    }
    finally {
      pending.value = false
    }
  }

  return { tab, list, waiting, done, dialogOpen, action, current, reason, pending, ask, confirm }
}
