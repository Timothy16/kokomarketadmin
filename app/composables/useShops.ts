import type {
  AdminShop,
  AdminShopDetail,
  AdminShopStatus,
  AdminVendor,
  ApplicationDecisionBody,
  ApplicationDecisionResult,
  DocumentReviewBody,
  DocumentReviewResult,
  ShopApplicationDetail,
  ShopApplicationItem,
  ShopApplicationStatus,
  ShopChecklistItem,
} from '#shared/types/admin-api'
import type { NuxtApp } from '#app'
import type { FilterOption } from '~/composables/useActivityLog'

export type ShopsTab = 'all' | 'applications' | 'live' | 'suspended'

type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral'

export interface ShopLogoInfo {
  /** Image file, or initials on a coloured circle ("SUYA"). */
  src?: string
  initials?: string
  tone?: 'brown' | 'green' | 'dark' | 'amber' | 'red' | 'navy'
}

const LOGO_TONES = ['green', 'navy', 'brown', 'amber', 'red', 'dark'] as const

/** The API has no logos yet: the first word of the name ("DEMO") on a colour picked from the id. */
export function shopLogo(shop: { id: string, name: string }): ShopLogoInfo {
  const word = shop.name.trim().split(/\s+/)[0] ?? ''
  const hash = [...shop.id].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return { initials: word.slice(0, 4).toUpperCase(), tone: LOGO_TONES[hash % LOGO_TONES.length] }
}

export const SHOP_STATUS: Record<AdminShopStatus, { label: string, tone: Tone }> = {
  pending_review: { label: 'Application', tone: 'info' },
  setup_pending: { label: 'Setting up', tone: 'warning' },
  live: { label: 'Live', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
}

/** A status the app doesn't know yet still shows, in grey. */
export const shopStatus = (status: string) => SHOP_STATUS[status as AdminShopStatus] ?? { label: status.replace(/_/g, ' '), tone: 'neutral' as Tone }

export const APPLICATION_STATUS: Record<ShopApplicationStatus, { label: string, tone: Tone }> = {
  pending: { label: 'Pending', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
}

export const applicationStatus = (status: string) => APPLICATION_STATUS[status as ShopApplicationStatus] ?? { label: status, tone: 'neutral' as Tone }

export const SHOP_STATUS_OPTIONS: FilterOption<'' | AdminShopStatus>[] = [
  { value: '', label: 'All statuses' },
  ...(Object.keys(SHOP_STATUS) as AdminShopStatus[]).map(value => ({ value, label: SHOP_STATUS[value].label })),
]

export const APPLICATION_STATUS_OPTIONS: FilterOption<'' | ShopApplicationStatus>[] = [
  { value: '', label: 'All statuses' },
  ...(Object.keys(APPLICATION_STATUS) as ShopApplicationStatus[]).map(value => ({ value, label: APPLICATION_STATUS[value].label })),
]

/** One row of the shops table. */
export interface ShopRow {
  id: string
  name: string
  location: string
  vendor: string
  status: { label: string, tone: Tone }
  logo: ShopLogoInfo
}

const toRow = (shop: AdminShop): ShopRow => ({
  id: shop.id,
  name: shop.name,
  location: shop.location,
  vendor: shop.vendor.name,
  status: shopStatus(shop.status),
  logo: shopLogo(shop),
})

/**
 * GET /admin/shops: All shops (with a status filter) or one fixed status (the Live tab).
 * TODO: connect API. Type, alerts, orders, paid out, joined, the type and area filters and Export CSV
 * aren't in the API yet ("Coming soon").
 */
export function useShopList(fixedStatus?: AdminShopStatus) {
  const status = ref<'' | AdminShopStatus>('')
  const pages = useCursorPages<AdminShop>(`shops-${fixedStatus ?? 'all'}`, '/admin/shops', () => ({
    status: fixedStatus ?? (status.value || undefined),
  }))
  const shops = computed(() => pages.items.value.map(toRow))
  return { ...pages, shops, status }
}

/** One card of the Applications tab. */
export interface ApplicationCard {
  id: string
  name: string
  location: string
  vendor: string
  applied: string
  status: ShopApplicationStatus | string
  logo: ShopLogoInfo
}

/**
 * GET /admin/shop-applications with a status filter (pending / approved / rejected).
 * TODO: connect API. Owner and payout aren't in the API yet ("Coming soon").
 */
export function useShopApplications() {
  const status = ref<'' | ShopApplicationStatus>('')
  const pages = useCursorPages<ShopApplicationItem>('shop-applications', '/admin/shop-applications', () => ({
    status: status.value || undefined,
  }))
  const applications = computed<ApplicationCard[]>(() => pages.items.value.map(item => ({
    id: item.id,
    name: item.shop.name,
    location: item.shop.location,
    vendor: item.shop.vendor.name,
    applied: formatDayTime(item.submittedAt),
    status: item.status,
    logo: shopLogo(item.shop),
  })))
  return { ...pages, applications, status }
}

// ——— One shop ———

type Api = ReturnType<typeof useApi>

/**
 * The top bar shows the shop's name, and the server draws the layout before the page loads its data
 * (CLAUDE.md: SSR titles). So on the server a page's route middleware loads the data first;
 * in the browser the page opens at once with skeletons (lazy) and loads it itself.
 */
export async function preloadOnServer(key: string, load: (api: Api) => Promise<unknown>) {
  if (import.meta.client) return
  const nuxtApp = useNuxtApp()
  try {
    nuxtApp.payload.data[key] = await load(useApi())
  }
  catch {
    // The page loads it again and shows the error.
  }
}

/** Use what the server loaded (server render and hydration); fetch fresh on every visit after that. */
const serverData = (key: string, nuxtApp: NuxtApp) => (import.meta.server || nuxtApp.isHydrating ? nuxtApp.payload.data[key] : undefined)

export const shopKey = (id: string) => `shop-${id}`

/** GET /admin/shops/:id, then its vendor's shops (GET /admin/vendors/:vendorId). */
export async function loadShopPage(api: Api, id: string) {
  const shop = await api<AdminShopDetail>(`/admin/shops/${id}`)
  const vendor = await api<AdminVendor>(`/admin/vendors/${shop.vendor.id}`)
  return { shop, vendor }
}

export function useShopPage(id: string) {
  const api = useApi()
  return useAsyncData(shopKey(id), () => loadShopPage(api, id), { lazy: true, getCachedData: serverData })
}

// ——— One application ———

export type DocState = 'pending' | 'ok' | 'rejected' | 'missing'

export interface ShopDocument {
  /** documentId, or the kind while nothing is uploaded */
  id: string
  documentId: string | null
  name: string
  /** "Shop document", "Business document · optional", "Not added · required" */
  meta: string
  required: boolean
  state: DocState
  /** Question by the preview: "Name and number match?" */
  check: string
  rejectReason?: string
}

const DOCUMENT_KINDS: Record<string, { name: string, check: string }> = {
  location_permit: { name: 'Location permit', check: 'Permit matches the shop and location?' },
  business_registration: { name: 'Business registration', check: 'Name and number match?' },
  supporting_document: { name: 'Supporting document', check: 'Supports this application?' },
}

const titleCase = (kind: string) => kind.replace(/_/g, ' ').replace(/^\w/, char => char.toUpperCase())

function docState(status: string): DocState {
  if (status === 'accepted') return 'ok'
  if (status === 'pending' || status === 'missing') return status
  // Anything else is a replacement request (rejected).
  return 'rejected'
}

function toDocument(item: ShopChecklistItem): ShopDocument {
  const kind = DOCUMENT_KINDS[item.kind] ?? { name: titleCase(item.kind), check: 'Does this document look right?' }
  const state = item.documentId ? docState(item.status) : 'missing'
  const owner = item.scope === 'vendor' ? 'Business document' : 'Shop document'
  return {
    id: item.documentId ?? item.kind,
    documentId: item.documentId,
    name: kind.name,
    meta: state === 'missing'
      ? `Not added · ${item.required ? 'required' : 'optional'}`
      : `${owner}${item.required ? '' : ' · optional'}`,
    required: item.required,
    state,
    check: kind.check,
    rejectReason: item.reviewReason ?? undefined,
  }
}

export const applicationKey = (id: string) => `shop-application-${id}`

export const loadApplication = (api: Api, id: string) => api<ShopApplicationDetail>(`/admin/shop-applications/${id}`)

const REVIEW_ERRORS: Record<number, string> = {
  409: 'This application changed while you were looking. We\'ve reloaded it, so check it again.',
  422: 'This can\'t be done for this application right now. Reload and check its documents.',
}

const reviewError = (error: unknown) => {
  const status = (error as { statusCode?: number })?.statusCode ?? 0
  return REVIEW_ERRORS[status] ?? apiErrorMessage(error)
}

/**
 * A shop application and its checklist: review each document (accept / ask for a new one),
 * then approve or reject the application. Approve follows the API's stage (ready_to_approve).
 */
export function useShopApplication(id: string) {
  const api = useApi()
  const page = useAsyncData(applicationKey(id), () => loadApplication(api, id), { lazy: true, getCachedData: serverData })

  const application = computed(() => page.data.value)
  const documents = computed(() => (application.value?.checklist ?? []).map(toDocument))
  const required = computed(() => documents.value.filter(doc => doc.required))
  /** Looked at: accepted or sent back. */
  const checked = computed(() => required.value.filter(doc => doc.state === 'ok' || doc.state === 'rejected').length)
  const isPending = computed(() => application.value?.status === 'pending')
  /** The API owns the approve rule: on only when it says ready_to_approve. */
  const canApprove = computed(() => isPending.value && application.value?.stage === 'ready_to_approve')
  /** Why Approve store is off, from the API's stage. */
  const approveHint = computed(() => {
    switch (application.value?.stage) {
      case 'policy_missing': return 'No review checklist is set up for this application yet, so it can\'t be approved.'
      case 'waiting_for_shop': return 'A required document is missing or was sent back. Waiting for the Shop.'
      case 'needs_review': return 'Mark every required document as Looks good to approve.'
      default: return 'This application can\'t be approved right now.'
    }
  })

  /** The PDF of one document, fetched with the admin's token. */
  const preview = (documentId: string) => api<Blob>(`/admin/shop-applications/${id}/documents/${documentId}/preview`, { responseType: 'blob' })

  async function send<T>(path: string, body: DocumentReviewBody | ApplicationDecisionBody) {
    try {
      const data = await api<T>(path, { method: 'POST', body })
      await page.refresh()
      return { ok: true as const, data }
    }
    catch (error) {
      if ((error as { statusCode?: number })?.statusCode === 409) await page.refresh()
      return { ok: false as const, message: reviewError(error) }
    }
  }

  const reviewDocument = (documentId: string, body: DocumentReviewBody) =>
    send<DocumentReviewResult>(`/admin/shop-applications/${id}/documents/${documentId}/reviews`, body)

  const decide = (body: ApplicationDecisionBody) =>
    send<ApplicationDecisionResult>(`/admin/shop-applications/${id}/decisions`, body)

  return {
    application,
    pending: page.pending,
    error: page.error,
    refresh: page.refresh,
    documents,
    required,
    checked,
    isPending,
    canApprove,
    approveHint,
    preview,
    reviewDocument,
    decide,
  }
}
