import type { MarketRulesBody, MarketRulesResponse } from '#shared/types/admin-api'

const PATH = '/admin/marketplace/rules'
/** Kenya only for now (KSh). */
const MARKET = 'KE'

/** "BEFORE_READY_TIME" → "Before ready time". */
export const enumLabel = (value: string) => {
  const text = value.toLowerCase().replace(/_/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Marketplace rules for Kenya (orders, riders, complaints and refunds). Editing needs marketplace.rules.update.
 * TODO: connect API. Other screens (Cancel order, Problem cases, Payments) still read the sample rules
 * from useMarketSettings until they are connected.
 */
export function useMarketRules() {
  const api = useApi()
  const { can } = useAdminSession()
  const page = useAsyncData('market-rules', () => api<MarketRulesResponse>(PATH, { query: { market: MARKET } }), { lazy: true })
  const canEdit = computed(() => can('marketplace.rules.update'))

  async function save(body: MarketRulesBody): Promise<{ ok: true } | { ok: false, message: string }> {
    try {
      page.data.value = await api<MarketRulesResponse>(PATH, { method: 'PUT', query: { market: MARKET }, body })
      return { ok: true }
    }
    catch (error) {
      const detail = (error as { data?: { detail?: unknown } })?.data?.detail
      return { ok: false, message: typeof detail === 'string' && detail ? detail : apiErrorMessage(error) }
    }
  }

  return { rules: page.data, pending: page.pending, error: page.error, refresh: page.refresh, canEdit, save }
}
