import type { DeliveryPricingSettings, FlatDeliveryPricing, PerKmDeliveryPricing } from '#shared/types/admin-api'

const PATH = '/admin/marketplace/delivery-pricing'
/** Kenya only for now (KSh); Nigeria can come later with a market switch. */
const MARKET = 'KE'

/** "15000" → 150 (minor units → shillings). */
export const fromMinor = (minor: string, minorUnits = 2) => Number(minor) / 10 ** minorUnits
/** 150 → "15000". */
export const toMinor = (amount: number, minorUnits = 2) => String(Math.round(amount * 10 ** minorUnits))

/**
 * Delivery pricing for Kenya: a flat fee or per km. Saving sends one option and makes it live at once.
 * Editing needs a delivery pricing permission (draft, submit or decide); others see it read-only.
 */
export function useDeliveryPricing() {
  const api = useApi()
  const { can } = useAdminSession()
  const page = useAsyncData('delivery-pricing', () => api<DeliveryPricingSettings>(PATH, { query: { market: MARKET } }), { lazy: true })

  const canEdit = computed(() => ['draft.update', 'submit', 'decide'].some(action => can(`marketplace.delivery_pricing.${action}`)))

  async function save(body: FlatDeliveryPricing | PerKmDeliveryPricing): Promise<{ ok: true } | { ok: false, message: string }> {
    try {
      page.data.value = await api<DeliveryPricingSettings>(PATH, { method: 'PUT', query: { market: MARKET }, body })
      return { ok: true }
    }
    catch (error) {
      const detail = (error as { data?: { detail?: unknown } })?.data?.detail
      return { ok: false, message: typeof detail === 'string' && detail ? detail : apiErrorMessage(error) }
    }
  }

  return { pricing: page.data, pending: page.pending, error: page.error, refresh: page.refresh, canEdit, save }
}
