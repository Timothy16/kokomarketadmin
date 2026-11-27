import type { AdminShop, ShopCommissionBody, ShopCommissionRate } from '#shared/types/admin-api'
import type { ShopLogoInfo } from '~/composables/useShops'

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

/** TODO: connect API. No endpoint for the default rates yet. */
export const DEFAULT_COMMISSION = { delivery: 10, pickup: 5 }

/** One row of the Commission tab. Shops that aren't approved yet have no rate (all null). */
export interface CommissionRow {
  id: string
  name: string
  sub: string
  logo: ShopLogoInfo
  type: ShopCommissionRate['type'] | null
  delivery: number | null
  pickup: number | null
}

/**
 * GET /admin/shops with each shop's commission; Edit sets a custom rate or puts the shop back on the defaults.
 * TODO: connect API. Search and the rate filter aren't in the API yet.
 */
export function useShopCommissions() {
  const api = useApi()
  const { can } = useAdminSession()
  const pages = useCursorPages<AdminShop>('commission-shops', '/admin/shops', {})
  const canEdit = computed(() => can('marketplace.commission.propose') || can('marketplace.commission.approve'))

  async function saveRate(shopId: string, body: ShopCommissionBody): Promise<{ ok: true } | { ok: false, message: string }> {
    try {
      await api<ShopCommissionRate>(`/admin/marketplace/commission/shops/${shopId}`, { method: 'PUT', body })
      await pages.refresh()
      return { ok: true }
    }
    catch (error) {
      // The API explains refusals (e.g. a shop that isn't approved) in `detail`.
      const detail = (error as { data?: { detail?: unknown } })?.data?.detail
      return { ok: false, message: typeof detail === 'string' && detail ? detail : apiErrorMessage(error) }
    }
  }
  const shops = computed<CommissionRow[]>(() => pages.items.value.map(shop => ({
    id: shop.id,
    name: shop.name,
    sub: `${shop.location} · ${shop.vendor.name}`,
    logo: shopLogo(shop),
    type: shop.commission?.type ?? null,
    delivery: shop.commission?.deliveryPercent ?? null,
    pickup: shop.commission?.pickupPercent ?? null,
  })))
  return { ...pages, shops, canEdit, saveRate }
}

// TODO: connect API. Sample settings from the Marketplace settings designs.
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
  const delivery = useState<DeliveryPricing>('market-delivery', () => ({ ...DELIVERY }))
  /** Delivery pricing option sent to Approvals and not decided yet (design: per km). */
  const deliveryWaiting = useState<DeliveryPricing['mode'] | null>('market-delivery-waiting', () => 'per-km')
  const points = useState<PointsSettings>('market-points', () => ({ ...POINTS }))
  const rules = useState<RulesSettings>('market-rules', () => ({ ...RULES }))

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

  return { delivery, deliveryWaiting, points, rules, savePoints, saveRules, sendDeliveryForApproval }
}
