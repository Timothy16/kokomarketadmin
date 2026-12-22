/** The invite emailed to a new admin. It lasts 1 hour. */
export interface AdminInvitation {
  id: string
  adminUserId: string
  /** "pending", "accepted", "expired" or "revoked" */
  status: string
  version: number
  expiresAt: string
  deliveryState: string
}

/** GET /api/v1/admin/me, GET /admin/users/:id, and each item of GET /admin/users */
export interface AdminProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  phone: string | null
  invitation: AdminInvitation | null
  /** "super_admin", "operations_manager" or "team_admin" */
  roleKey: string
  /** "active", "invited"… */
  status: string
  version: number
  createdAt: string
  individualPermissions: string[]
  /** e.g. "payments.read", "payouts.release" */
  permissions: string[]
  /** e.g. "orders", "vendors", "payments", "support", "problem_cases", "payouts", "logistics" */
  moduleKeys: string[]
}

/** POST /api/v1/admin/auth/login and /auth/refresh */
export interface AdminAuthResponse {
  session: {
    access_token: string
    refresh_token: string
    token_type: string
    /** Seconds (3600: the access token lasts 1 hour). */
    expires_in: number
    /** Unix seconds. */
    expires_at: number
  }
  admin: AdminProfile
}

/** Why a log in or session failed. Sent from the auth server to the login screen. */
export type LogInError = 'wrong-details' | 'not-admin' | 'unavailable' | 'expired'

/** GET /api/v1/admin/users (?cursor= for the next page) */
export interface AdminUsersPage {
  items: AdminProfile[]
  nextCursor: string | null
}

/** GET /api/v1/admin/permission-bundles: the modules a Team admin can be given. */
export interface PermissionBundle {
  key: string
  permissions: string[]
}

/** POST /api/v1/admin/invitations. Operations Managers get every module, so their moduleKeys are []. */
export interface AdminInviteBody {
  email: string
  firstName: string
  lastName: string
  roleKey: 'operations_manager' | 'team_admin'
  moduleKeys: string[]
}

/** PATCH /api/v1/admin/users/:id/status */
export interface AdminStatusBody {
  status: 'active' | 'suspended'
  reason: string
}

/** PATCH /api/v1/admin/users/:id/role */
export interface AdminRoleBody {
  roleKey: 'operations_manager' | 'team_admin'
}

/** PATCH /api/v1/admin/users/:id/permissions: modules to add and to take away (API module keys). */
export interface AdminPermissionsBody {
  grantModuleKeys: string[]
  revokeModuleKeys: string[]
}

/** What PATCH …/permissions sends back. */
export interface AdminPermissionsUpdate {
  id: string
  version: number
  /** e.g. "orders.read", "orders.manage" */
  individualPermissions: string[]
}

/**
 * POST /admin/invitations/:id/reinvitations (a new invite for a revoked or expired one) and
 * POST /admin/invitations/:id/delivery-attempts (email a pending invite again).
 */
export interface AdminInviteDelivery {
  /** The invite now in use (new after a reinvitation). */
  id: string
  adminUserId: string
  status: string
  version: number
  expiresAt: string
  /** "failed" when the email couldn't be sent; "unknown" while it's on its way. */
  deliveryState: string
  deliveryAttemptId: string
}

/** What PATCH …/status and …/role send back. */
export interface AdminUserUpdate {
  id: string
  roleKey: string
  status: string
  version: number
}

/** One entry of GET /api/v1/admin/activity-log. */
export interface ActivityLogItem {
  id: string
  /** `id` is null when it wasn't an admin ("System", "Vendor"). */
  actor: { id: string | null, displayName: string }
  /** e.g. "admins.status.update", "shop_application.decided" */
  action: string
  /** API module key, e.g. "admin_management", "approvals" */
  module: string
  target: { type: string, id: string }
  /** e.g. "Changed an admin account status" */
  summary: string
  createdAt: string
}

/** GET /api/v1/admin/activity-log (?cursor= with the same filters for the next page) */
export interface ActivityLogPage {
  items: ActivityLogItem[]
  nextCursor: string | null
}

// ——— Shops and shop applications ———

/** Stored shop status (the `status` filter of GET /admin/shops). */
export type AdminShopStatus = 'pending_review' | 'setup_pending' | 'live' | 'rejected'

/** One shop of GET /api/v1/admin/shops (?after= the last nextCursor, same filters). */
export interface AdminShop {
  id: string
  name: string
  location: string
  status: AdminShopStatus
  vendor: { id: string, name: string }
  /** Only on approved shops. */
  commission?: ShopCommissionRate
}

/** Koko's commission on a shop: the default rates or a deal for that shop (custom). */
export interface ShopCommissionRate {
  currency: string
  deliveryPercent: number
  pickupPercent: number
  type: 'default' | 'custom'
}

/** Amounts are strings in minor units (KSh 150 = "15000" when minorUnits is 2); distances are strings in km. */
export interface FlatDeliveryPricing {
  type: 'flat'
  maxDistanceKm: string
  feeMinor: string
}

export interface PerKmDeliveryPricing {
  type: 'per_km'
  maxDistanceKm: string
  startingFeeMinor: string
  perKmMinor: string
  minimumFeeMinor: string
}

export type DeliveryPricingType = FlatDeliveryPricing['type'] | PerKmDeliveryPricing['type']

/** GET and PUT /api/v1/admin/marketplace/delivery-pricing?market=KE (PUT sends one option and makes it live). */
export interface DeliveryPricingSettings {
  currency: string
  minorUnits: number
  recipient: string
  /** The option customers pay now; null when neither is live. */
  activeType: DeliveryPricingType | null
  flat: FlatDeliveryPricing
  perKm: PerKmDeliveryPricing
  /** What customers pay at sample road distances, worked out from the saved prices. */
  summary: { distanceKm: number, flatFeeMinor: string, perKmFeeMinor: string }[]
}

/** How customers spend points (PUT body). Money values are strings in shillings ("0.1", "500"). */
export interface PointsSettingsBody {
  pointValue: string
  minimumFoodSubtotal: string
  maxCoveragePercent: number
  allowMixedPayment: boolean
  coversDelivery: boolean
}

/** GET and PUT /api/v1/admin/marketplace/points?market=KE */
export interface PointsSettingsResponse {
  currency: string
  settings: PointsSettingsBody
  /** e.g. "MANAGED_IN_KOKOSEND", "COMING_SOON" */
  earning: { kokosendTransfers: string, marketOrders: string, expiry: string, pointsPerOrder: number | null }
  /** "UNAVAILABLE" until the API has the month's numbers. */
  monthlyUsage: { status: string }
  /** Who pays for points, e.g. "KOKO". */
  funding: string
  /** Customers can spend points at checkout. */
  redemptionEnabled: boolean
}

/** Marketplace rules (PUT body). Times in seconds; the refund approval amount is a string in shillings. */
export interface MarketRulesBody {
  shopAcceptanceSeconds: number
  liveOrdersEscalationSeconds: number
  kitchenLatenessSeconds: number
  riderAcceptanceSeconds: number
  roadLatenessSeconds: number
  dispatchEscalationSeconds: number
  deliveryAutoConfirmationSeconds: number
  complaintReplySeconds: number
  refundApprovalAmount: string
  refundToSourceWorkingDays: number
  allowShopItemRemovalAfterAcceptance: boolean
  kokoCoversRiderProblems: boolean
}

/** GET and PUT /api/v1/admin/marketplace/rules?market=KE */
export interface MarketRulesResponse {
  currency: string
  settings: MarketRulesBody
  /** Set by Koko, not editable here, e.g. riderArrivalTarget "BEFORE_READY_TIME". */
  fixedSettings: { pickupCodeLength: number, riderArrivalTarget: string, refundDestination: string }
  /** e.g. suggestItemSwap "COMING_SOON" */
  comingSoon: { suggestItemSwap: string, liveRiderLocation: string }
  /** The system applies these rules to orders. */
  runtimeEnforced: boolean
}

/** PUT /api/v1/admin/marketplace/commission/shops/:shopId (sends back a ShopCommissionRate). */
export type ShopCommissionBody = { type: 'default' } | { type: 'custom', deliveryPercent: number, pickupPercent: number }

export interface AdminShopPage {
  items: AdminShop[]
  nextCursor: string | null
}

/** GET /api/v1/admin/shops/:id */
export interface AdminShopDetail extends AdminShop {
  application: { id: string, status: ShopApplicationStatus } | null
}

/** GET /api/v1/admin/vendors/:id: the vendor and its shops. */
export interface AdminVendor {
  id: string
  name: string
  shops: { items: Omit<AdminShop, 'vendor'>[], nextCursor: string | null }
}

export type ShopApplicationStatus = 'pending' | 'approved' | 'rejected'

/** One application of GET /api/v1/admin/shop-applications. */
export interface ShopApplicationItem {
  id: string
  status: ShopApplicationStatus
  submittedAt: string
  shop: AdminShop
  /**
   * policy_missing: no review checklist set up · waiting_for_shop: a required document is missing or sent back ·
   * needs_review: a required document awaits review · ready_to_approve: an admin can approve (also approved / rejected).
   */
  stage: ShopApplicationStage | string
}

export type ShopApplicationStage = 'policy_missing' | 'waiting_for_shop' | 'needs_review' | 'ready_to_approve' | 'approved' | 'rejected'

export interface ShopApplicationPage {
  items: ShopApplicationItem[]
  nextCursor: string | null
}

/** One document the application needs. `documentId` is null until the Shop uploads it. */
export interface ShopChecklistItem {
  scope: 'shop' | 'vendor' | string
  /** e.g. location_permit, business_registration, supporting_document */
  kind: string
  required: boolean
  documentId: string | null
  version: number | null
  /** pending, accepted, missing, or a replacement request */
  status: string
  reviewReason: string | null
}

/** GET /api/v1/admin/shop-applications/:id */
export interface ShopApplicationDetail extends ShopApplicationItem {
  policyVersion: number | null
  decisionReason: string | null
  decidedAt: string | null
  checklist: ShopChecklistItem[]
}

/** POST …/shop-applications/:id/documents/:documentId/reviews */
export type DocumentReviewBody = { action: 'accept' } | { action: 'request_replacement', reason: string }

export interface DocumentReviewResult {
  documentId: string
  version: number
  status: string
  reason: string | null
}

/** POST …/shop-applications/:id/decisions */
export type ApplicationDecisionBody = { action: 'approve' } | { action: 'reject', reason: string }

export interface ApplicationDecisionResult {
  applicationId: string
  shopId: string
  status: ShopApplicationStatus
  reason: string | null
}

/** What customers see of a category: nothing, a Coming soon tile with Notify me, or the live category. */
export type MarketCategoryStatus = 'HIDDEN' | 'COMING_SOON' | 'LIVE'

/**
 * GET /api/v1/admin/marketplace/categories(/:id). Create, rename and status changes send it back
 * without homepagePosition and shopCount.
 */
export interface AdminMarketCategory {
  id: string
  name: string
  status: MarketCategoryStatus
  visible: boolean
  liveSince: string | null
  /** 1 = first on Koko Market home. */
  homepagePosition?: number
  shopCount?: number
}

/** GET …/marketplace/categories?order=homepage&limit&cursor */
export interface AdminMarketCategoryPage {
  items: AdminMarketCategory[]
  nextCursor: string | null
}

/** PUT …/marketplace/categories/homepage-order: place before another category, or at the end (null). */
export interface MarketCategoryOrderBody {
  categoryId: string
  beforeCategoryId: string | null
}

/** Live Orders: a stage, and the tabs (every stage plus "all_live"). */
export type LiveOrderStage = 'not_accepted' | 'preparing' | 'on_the_way' | 'awaiting_confirm'
export type LiveOrdersTab = 'all_live' | LiveOrderStage

/** One row of GET /admin/live-orders. Times are ISO strings; the Time column counts from serverTime. */
export interface LiveOrderRow {
  id: string
  code: string
  stage: LiveOrderStage
  shopId: string
  shopName: string
  customerName: string
  area: string
  /** Not accepted: the shop must accept by then. */
  acceptBy: string | null
  /** Preparing: the shop's ready time; null once marked ready. */
  readyBy: string | null
  /** Awaiting confirm: confirms by itself at this time. */
  autoConfirmAt: string | null
  stageEnteredAt: string
}

/** acceptance_delayed, preparation_overdue, delivery_overdue (string: the API may add more). */
export interface LiveOrderAlert {
  orderId: string
  code: string
  shopName: string
  reason: string
  since: string
}

/** A due "check again" reminder, set when logging a call. */
export interface LiveOrderReminder {
  callLogId: string
  orderId: string
  code: string
  shopName: string
  remindAt: string
}

/** GET /admin/live-orders (?tab, shopId, area, search, after, limit): the whole Live Orders screen. */
export interface LiveOrdersResponse {
  serverTime: string
  tabCounts: Partial<Record<LiveOrdersTab, number>>
  orders: LiveOrderRow[]
  needsAttention: { alerts: LiveOrderAlert[], orderCount: number }
  myReminders: LiveOrderReminder[]
  filterOptions: { areas: { key: string, label: string }[], shops: { id: string, name: string }[] }
  nextCursor: string | null
}

export type CallContact = 'shop' | 'customer' | 'rider'
export type CallOutcome = 'reached' | 'no_answer' | 'busy' | 'voicemail'

/** A call in the order's history (POST …/call-logs returns one). */
export interface LiveOrderCallLog {
  id: string
  contact: CallContact
  outcome: CallOutcome
  note: string | null
  /** The admin's name. */
  loggedBy: string
  loggedAt: string
  remindAt: string | null
}

/** POST /admin/live-orders/:id/call-logs. Leave remindInMinutes out for no reminder. */
export interface LiveOrderCallLogBody {
  contact: CallContact
  outcome: CallOutcome
  note?: string
  remindInMinutes?: 10 | 20
}

/** One timeline event: placed, accepted, ready, picked_up, delivered (string: the API may add more). */
export interface LiveOrderEvent {
  type: string
  at: string
  actor: { role: string, name: string | null }
  readyBy?: string
}

/** GET /admin/live-orders/:id. Amounts in minor units (KES 80000 = KSh 800). */
export interface LiveOrderDetail {
  id: string
  code: string
  stage: LiveOrderStage
  people: {
    shop: { name: string, phone: string | null }
    customer: { name: string }
    rider?: { name: string } | null
  }
  items: {
    name: string
    variant: string | null
    selectedOptions: unknown[]
    quantity: number
    unitPriceMinor: number
  }[]
  total: { amountMinor: number, currency: string }
  timeline: LiveOrderEvent[]
  callLogs: LiveOrderCallLog[]
}
