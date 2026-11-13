import type { ShopLogoInfo } from '~/composables/useShops'

export type CategoryStatus = 'live' | 'soon' | 'hidden'
export type CategoryIcon = 'restaurants' | 'groceries' | 'liquor' | 'shopping' | 'lifestyle' | 'travel' | 'visa' | 'idea'

export interface MarketCategory {
  id: string
  name: string
  /** Sub-line when not live ("Waiting for licensed stores"); live categories show their numbers. */
  note: string
  icon: CategoryIcon
  status: CategoryStatus
  shops?: number
  ordersThisWeek?: number
  notifyCount: number
  liveSince?: string
}

export const CATEGORY_STATUS_LABELS: Record<CategoryStatus, string> = { live: 'Live', soon: 'Coming soon', hidden: 'Hidden' }

export interface ShopCommission {
  id: string
  name: string
  sub: string
  logo: ShopLogoInfo
  delivery: number
  pickup: number
  note?: string
}

export interface DeliveryPricing {
  mode: 'flat' | 'per-km'
  flatFee: number
  flatMaxKm: number
  startFee: number
  perKm: number
  minFee: number
  perKmMaxKm: number
}

export interface PointsSettings {
  pointValue: number
  maxShare: number
  minOrder: number
  combine: boolean
  coverDelivery: boolean
}

export interface RulesSettings {
  acceptMin: number
  alertMin: number
  lateKitchenMin: number
  removeItems: boolean
  riderAcceptSec: number
  lateRoadMin: number
  noRiderMin: number
  autoConfirmHours: number
  complaintHours: number
  refundApprovalKsh: number
  refundSourceDays: number
  riderNeverShop: boolean
}

// TODO: connect API. Sample settings from the Marketplace settings designs.
const CATEGORIES: MarketCategory[] = [
  { id: 'restaurants', name: 'Restaurants', note: '', icon: 'restaurants', status: 'live', shops: 6, ordersThisWeek: 412, notifyCount: 0, liveSince: '2 Nov' },
  { id: 'groceries', name: 'Groceries & Minimart', note: '', icon: 'groceries', status: 'live', shops: 8, ordersThisWeek: 233, notifyCount: 0, liveSince: '2 Nov' },
  { id: 'liquor', name: 'Liquor & Beverages', note: 'Waiting for licensed stores', icon: 'liquor', status: 'soon', notifyCount: 1284 },
  { id: 'shopping', name: 'Shopping', note: 'Shows Coming soon + Notify me', icon: 'shopping', status: 'soon', notifyCount: 612 },
  { id: 'lifestyle', name: 'Lifestyle & Services', note: 'Shows Coming soon + Notify me', icon: 'lifestyle', status: 'soon', notifyCount: 347 },
  { id: 'travel', name: 'Travel & Holidays', note: 'Shows Coming soon + Notify me', icon: 'travel', status: 'soon', notifyCount: 905 },
  { id: 'visa', name: 'Visa & Immigration', note: 'Shows Coming soon + Notify me', icon: 'visa', status: 'soon', notifyCount: 1133 },
  { id: 'pharmacy', name: 'Pharmacy', note: 'Idea, not announced', icon: 'idea', status: 'hidden', notifyCount: 0 },
]

const COMMISSIONS: ShopCommission[] = [
  { id: 'c1', name: 'Kitchenette Kilimani', sub: 'Kitchenette · Adaeze Okafor', logo: { initials: 'KITCH.', tone: 'dark' }, delivery: 10, pickup: 5 },
  { id: 'c2', name: 'Kitchenette Westlands', sub: 'Kitchenette · Adaeze Okafor', logo: { initials: 'KITCH.', tone: 'dark' }, delivery: 10, pickup: 5 },
  { id: 'c3', name: 'Mama Put Westlands', sub: 'Bisi Ade', logo: { initials: 'MAMA', tone: 'brown' }, delivery: 8, pickup: 4, note: 'Launch deal until 31 Jan 2027 · set by James O.' },
  { id: 'c4', name: 'Suya Spot Lavington', sub: 'Musa Bello', logo: { initials: 'SUYA', tone: 'red' }, delivery: 10, pickup: 5 },
  { id: 'c5', name: 'Naija Foodstuff Hub', sub: 'Tunde Ojo', logo: { initials: 'NAIJA', tone: 'green' }, delivery: 7, pickup: 5, note: 'Groceries · lower margin agreed 2 Nov' },
  { id: 'c6', name: 'Eko Market Kilimani', sub: 'Funmi A.', logo: { initials: 'EKO', tone: 'red' }, delivery: 10, pickup: 5 },
]

export const DEFAULT_COMMISSION = { delivery: 10, pickup: 5 }

const DELIVERY: DeliveryPricing = { mode: 'flat', flatFee: 150, flatMaxKm: 12, startFee: 100, perKm: 30, minFee: 150, perKmMaxKm: 12 }
const POINTS: PointsSettings = { pointValue: 0.1, maxShare: 50, minOrder: 500, combine: true, coverDelivery: false }
const RULES: RulesSettings = {
  acceptMin: 5,
  alertMin: 3,
  lateKitchenMin: 10,
  removeItems: true,
  riderAcceptSec: 60,
  lateRoadMin: 45,
  noRiderMin: 3,
  autoConfirmHours: 2,
  complaintHours: 24,
  refundApprovalKsh: 10_000,
  refundSourceDays: 2,
  riderNeverShop: true,
}

/** Per-km price for a road distance, never under the minimum. */
export function perKmPrice(pricing: DeliveryPricing, km: number) {
  return Math.max(pricing.minFee, pricing.startFee + pricing.perKm * km)
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/** Marketplace settings (shared state; the refund approval limit is also used by Cancel order). */
export function useMarketSettings() {
  const categories = useState<MarketCategory[]>('market-categories', () => CATEGORIES.map(item => ({ ...item })))
  const commissions = useState<ShopCommission[]>('market-commissions', () => COMMISSIONS.map(item => ({ ...item })))
  const delivery = useState<DeliveryPricing>('market-delivery', () => ({ ...DELIVERY }))
  /** Delivery pricing option sent to Approvals and not decided yet (design: per km). */
  const deliveryWaiting = useState<DeliveryPricing['mode'] | null>('market-delivery-waiting', () => 'per-km')
  const points = useState<PointsSettings>('market-points', () => ({ ...POINTS }))
  const rules = useState<RulesSettings>('market-rules', () => ({ ...RULES }))

  async function setCategoryStatus(id: string, status: CategoryStatus) {
    // TODO: connect API, e.g. $fetch(`/api/admin/categories/${id}`, { method: 'PATCH', body: { status } })
    await wait(300)
    const day = new Date().toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })
    categories.value = categories.value.map(item => (item.id === id
      ? { ...item, status, liveSince: status === 'live' ? item.liveSince ?? day : undefined, notifyCount: status === 'live' ? 0 : item.notifyCount }
      : item))
  }

  async function savePoints(value: PointsSettings) {
    // TODO: connect API, e.g. $fetch('/api/admin/settings/points', { method: 'PUT', body: value })
    await wait(500)
    points.value = { ...value }
  }

  async function saveRules(value: RulesSettings) {
    // TODO: connect API, e.g. $fetch('/api/admin/settings/rules', { method: 'PUT', body: value })
    await wait(500)
    rules.value = { ...value }
  }

  /** Delivery pricing changes go to Approvals (Martin Koko); what's live stays until approved. */
  async function sendDeliveryForApproval(draft: DeliveryPricing) {
    const { addRequest } = useApprovals()
    const summary = draft.mode === 'flat'
      ? `Flat fee ${formatKsh(draft.flatFee)}, up to ${draft.flatMaxKm} km.`
      : `${formatKsh(draft.startFee)} + ${formatKsh(draft.perKm)} per km, never less than ${formatKsh(draft.minFee)}, up to ${draft.perKmMaxKm} km.`
    await addRequest({
      kind: 'fee',
      label: 'Change a fee',
      title: draft.mode === 'flat' ? 'Delivery pricing · flat fee' : 'Delivery pricing · per km',
      description: summary,
      amount: draft.mode === 'flat' ? draft.flatFee : draft.minFee,
    })
    deliveryWaiting.value = draft.mode
  }

  return { categories, commissions, delivery, deliveryWaiting, points, rules, setCategoryStatus, savePoints, saveRules, sendDeliveryForApproval }
}
