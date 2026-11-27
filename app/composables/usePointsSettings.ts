import type { PointsSettingsBody, PointsSettingsResponse } from '#shared/types/admin-api'

const PATH = '/admin/marketplace/points'
/** Kenya only for now (KSh). */
const MARKET = 'KE'

/** How customers spend points (Kenya). Editing needs marketplace.points.update; others see it read-only. */
export function usePointsSettings() {
  const api = useApi()
  const { can } = useAdminSession()
  const page = useAsyncData('points-settings', () => api<PointsSettingsResponse>(PATH, { query: { market: MARKET } }), { lazy: true })
  const canEdit = computed(() => can('marketplace.points.update'))

  async function save(body: PointsSettingsBody): Promise<{ ok: true } | { ok: false, message: string }> {
    try {
      page.data.value = await api<PointsSettingsResponse>(PATH, { method: 'PUT', query: { market: MARKET }, body })
      return { ok: true }
    }
    catch (error) {
      const detail = (error as { data?: { detail?: unknown } })?.data?.detail
      return { ok: false, message: typeof detail === 'string' && detail ? detail : apiErrorMessage(error) }
    }
  }

  return { points: page.data, pending: page.pending, error: page.error, refresh: page.refresh, canEdit, save }
}
