import type { ApprovalKind } from '~/composables/useApprovals'

export type NeedIcon = 'rider' | 'late' | 'not-accepted' | 'refund' | 'pricing' | 'shop'

export interface NeedItem {
  id: string
  icon: NeedIcon
  title: string
  sub: string
  action: string
  /** Where the action goes; no link = display only for now. */
  to?: string
}

// TODO: connect API. Sample numbers from the Overview design (today).
const ORDERS_BY_HOUR = [2, 1, 1, 1, 1, 1, 1, 2, 4, 5, 7, 11, 17, 14, 9, 6, 7, 12, 19, 24, 21, 12, 6, 2]
const NOW_HOUR = 19

const PERIODS = [
  { label: 'Today', orders: '186', paid: 'KSh 512k', commission: 'KSh 41.2k', delivery: 'KSh 21.3k' },
  { label: 'This week', orders: '1,104', paid: 'KSh 3.02M', commission: 'KSh 243k', delivery: 'KSh 126k' },
  { label: 'This month', orders: '2,318', paid: 'KSh 6.41M', commission: 'KSh 512k', delivery: 'KSh 262k' },
]

const NEEDS: NeedItem[] = [
  { id: 'n1', icon: 'rider', title: 'KM-20488 has no rider · ready 8:05', sub: 'Kitchenette Kilimani · Samuel O. couldn\'t take it', action: 'Assign' },
  { id: 'n2', icon: 'late', title: 'Peter M. 6 min late to shop', sub: 'KM-20501 · Suya Spot Lavington · ready 7:58', action: 'Call' },
  { id: 'n3', icon: 'not-accepted', title: 'KM-20492 not accepted · 3:48', sub: 'Kitchenette Kilimani · Kevin is calling', action: 'Open', to: '/live-orders/KM-20492' },
  { id: 'n4', icon: 'refund', title: '3 refund requests for finance', sub: 'Back to M-Pesa, bank and USDT · oldest 2 h', action: 'Open', to: '/payments' },
  { id: 'n5', icon: 'pricing', title: 'Per-km delivery pricing sent for approval', sub: 'By James O. · waiting for Martin', action: 'Review', to: '/approvals' },
  { id: 'n6', icon: 'shop', title: 'New shop: Kitchenette Westlands', sub: 'Existing Shop · needs a quick review', action: 'Review', to: '/shops' },
]

const KIND_WORDS: Record<ApprovalKind, [string, string]> = {
  refund: ['refund', 'refunds'],
  payout: ['payout run', 'payout runs'],
  suspend: ['suspension', 'suspensions'],
  fee: ['pricing change', 'pricing changes'],
}

/** Overview numbers. Periods are display-only for now, so this is always today. */
export function useOverview() {
  const { waiting } = useApprovals()

  const stats = {
    orders: 186,
    delivery: 142,
    pickup: 44,
    paid: 'KSh 512k',
    commission: 'KSh 41.2k',
    deliveryFees: 'KSh 21.3k',
  }

  /** "1 refund · 1 payout run · +2 more" from the requests that are waiting. */
  const approvalsNote = computed(() => {
    const counts = new Map<ApprovalKind, number>()
    for (const request of waiting.value) counts.set(request.kind, (counts.get(request.kind) ?? 0) + 1)
    const parts = [...counts].map(([kind, n]) => `${n} ${KIND_WORDS[kind][n === 1 ? 0 : 1]}`)
    if (!parts.length) return 'Nothing waiting'
    return parts.length > 2 ? `${parts.slice(0, 2).join(' · ')} · +${parts.length - 2} more` : parts.join(' · ')
  })

  return { stats, waiting, approvalsNote, byHour: ORDERS_BY_HOUR, nowHour: NOW_HOUR, periods: PERIODS, needs: NEEDS }
}
