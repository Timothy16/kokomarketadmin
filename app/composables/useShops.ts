export type ShopType = 'Restaurant' | 'Groceries'
export type ShopStatus = 'live' | 'application' | 'approved' | 'suspended'
export type ShopsTab = 'all' | 'applications' | 'live' | 'suspended'

export interface ShopLogoInfo {
  /** Image file, or initials on a coloured circle ("SUYA"). */
  src?: string
  initials?: string
  tone?: 'brown' | 'green' | 'dark' | 'amber' | 'red' | 'navy'
}

/** WhatsApp numbers set up for order alerts; 0 = off, null = alerts not set up. */
export interface ShopAlerts {
  whatsapp: number | null
  sms: boolean
}

export interface ShopRow {
  id: string
  name: string
  area: string
  owner: string
  type: ShopType
  status: ShopStatus
  alerts: ShopAlerts
  ordersThisMonth: number | null
  paidOut: string | null
  joined: string
  logo: ShopLogoInfo
  /** Brand account page (only Kitchenette is designed). */
  account?: string
  /** Application id for application rows. */
  application?: string
}

export const SHOP_STATUS: Record<ShopStatus, { label: string, tone: 'success' | 'info' | 'neutral' }> = {
  live: { label: 'Live', tone: 'success' },
  application: { label: 'Application', tone: 'info' },
  approved: { label: 'Approved', tone: 'success' },
  suspended: { label: 'Suspended', tone: 'neutral' },
}

const KITCHENETTE_LOGO: ShopLogoInfo = { src: '/images/demo/kitchenette-logo.png', initials: 'KIT', tone: 'red' }

// TODO: connect API. Sample shops from the All shops design, plus more live shops for the counts.
function sampleShops(): ShopRow[] {
  const live = (row: Omit<ShopRow, 'status' | 'joined'> & { joined?: string }): ShopRow => ({ joined: '2 Nov', ...row, status: 'live' })
  return [
    live({ id: 's1', name: 'Kitchenette Nairobi', area: 'Kilimani', owner: 'Adaeze Okafor', type: 'Restaurant', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 412, paidOut: 'KSh 984k', logo: KITCHENETTE_LOGO, account: 'kitchenette' }),
    live({ id: 's2', name: 'Mama Put Westlands', area: 'Westlands', owner: 'Bisi Ade', type: 'Restaurant', alerts: { whatsapp: 1, sms: true }, ordersThisMonth: 288, paidOut: 'KSh 611k', logo: { initials: 'MAMA', tone: 'amber' } }),
    live({ id: 's3', name: 'Suya Spot Lavington', area: 'Lavington', owner: 'Musa Bello', type: 'Restaurant', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 201, paidOut: 'KSh 402k', logo: { initials: 'SUYA', tone: 'brown' } }),
    live({ id: 's4', name: 'Naija Foodstuff Hub', area: 'Kilimani', owner: 'Tunde Ojo', type: 'Groceries', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 176, paidOut: 'KSh 538k', logo: { initials: 'NAIJA', tone: 'green' } }),
    live({ id: 's5', name: 'Eko Market Kilimani', area: 'Kilimani', owner: 'Funmi A.', type: 'Groceries', alerts: { whatsapp: 0, sms: true }, ordersThisMonth: 64, paidOut: 'KSh 151k', logo: { initials: 'EKO', tone: 'red' } }),
    { id: 's6', name: 'Yaya Center Kilimani', area: 'Ngong Rd', owner: 'Emeka N.', type: 'Restaurant', status: 'application', alerts: { whatsapp: null, sms: false }, ordersThisMonth: null, paidOut: null, joined: '2 Nov', logo: { initials: 'YAYA', tone: 'navy' }, application: 'yaya-center-kilimani' },
    { id: 's7', name: 'Buka Express', area: 'Kileleshwa', owner: 'Ngozi U.', type: 'Restaurant', status: 'suspended', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 12, paidOut: 'KSh 26k', joined: '2 Nov', logo: { initials: 'BUKA', tone: 'dark' } },
    { id: 's8', name: 'Abuja Corner Store', area: 'Westlands', owner: 'Hauwa Musa', type: 'Groceries', status: 'application', alerts: { whatsapp: null, sms: false }, ordersThisMonth: null, paidOut: null, joined: '11 Nov', logo: { initials: 'ABJ', tone: 'amber' }, application: 'abuja-corner-store' },
    { id: 's9', name: 'Royal Pepper Soup Joint', area: 'Kileleshwa', owner: 'Chuks Obi', type: 'Restaurant', status: 'application', alerts: { whatsapp: null, sms: false }, ordersThisMonth: null, paidOut: null, joined: '28 Oct', logo: { initials: 'ROYAL', tone: 'green' }, application: 'royal-pepper-soup-joint' },
    live({ id: 's10', name: 'Kitchenette Westlands', area: 'Westlands', owner: 'Adaeze Okafor', type: 'Restaurant', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 0, paidOut: 'KSh 0', joined: '10 Nov', logo: KITCHENETTE_LOGO, account: 'kitchenette' }),
    live({ id: 's11', name: 'Mama Ngina Kitchen', area: 'Hurlingham', owner: 'Wairimu K.', type: 'Restaurant', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 154, paidOut: 'KSh 298k', logo: { initials: 'MNK', tone: 'green' } }),
    live({ id: 's12', name: 'Jollof Republic', area: 'Kilimani', owner: 'Kemi A.', type: 'Restaurant', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 139, paidOut: 'KSh 276k', logo: { initials: 'JOL', tone: 'red' } }),
    live({ id: 's13', name: 'Green Basket Parklands', area: 'Parklands', owner: 'Ali Hassan', type: 'Groceries', alerts: { whatsapp: 1, sms: true }, ordersThisMonth: 121, paidOut: 'KSh 344k', logo: { initials: 'GB', tone: 'green' } }),
    live({ id: 's14', name: 'Chop Life Lavington', area: 'Lavington', owner: 'Obinna E.', type: 'Restaurant', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 98, paidOut: 'KSh 187k', logo: { initials: 'CHOP', tone: 'brown' } }),
    live({ id: 's15', name: 'Ofada Hut', area: 'Kileleshwa', owner: 'Yemi B.', type: 'Restaurant', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 87, paidOut: 'KSh 165k', logo: { initials: 'OFA', tone: 'dark' } }),
    live({ id: 's16', name: 'Lagos Spice Market', area: 'Westlands', owner: 'Sade O.', type: 'Groceries', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 72, paidOut: 'KSh 203k', logo: { initials: 'LSM', tone: 'amber' } }),
    live({ id: 's17', name: 'Pepper Soup Corner', area: 'Kilimani', owner: 'Ike N.', type: 'Restaurant', alerts: { whatsapp: 1, sms: true }, ordersThisMonth: 58, paidOut: 'KSh 109k', logo: { initials: 'PSC', tone: 'red' } }),
    live({ id: 's18', name: 'Abula Joint Hurlingham', area: 'Hurlingham', owner: 'Tola F.', type: 'Restaurant', alerts: { whatsapp: 2, sms: true }, ordersThisMonth: 41, paidOut: 'KSh 82k', logo: { initials: 'ABU', tone: 'brown' } }),
  ]
}

// ——— Applications ———

export type DocState = 'pending' | 'ok' | 'rejected' | 'missing'

export interface ShopDocument {
  id: string
  name: string
  /** "BN-2026-118 · PDF", "JPG · 2.1 MB". */
  meta: string
  required: boolean
  state: DocState
  /** Question by the preview: "Name and PIN match?" */
  check: string
  /** Highlighted line in the preview: "PIN: P051 ••• 824K · Name: …". */
  highlight?: string
  rejectReason?: string
}

export type ApplicationStatus = 'new' | 'waiting' | 'ready' | 'approved'

export interface ShopApplication {
  id: string
  shopId: string
  name: string
  type: ShopType
  area: string
  owner: string
  payout: string
  applied: string
  logo: ShopLogoInfo
  approved: boolean
  business: { address: string, phone: string, email: string, payoutLine: string, mpesaName?: string }
  documents: ShopDocument[]
}

export const APPLICATION_STATUS: Record<ApplicationStatus, { label: string, tone: 'info' | 'warning' | 'success' }> = {
  new: { label: 'New', tone: 'info' },
  waiting: { label: 'Waiting for Shop', tone: 'warning' },
  ready: { label: 'Ready to approve', tone: 'success' },
  approved: { label: 'Approved', tone: 'success' },
}

/** Kenya documents: 4 required for approval (design), business permit optional. */
function kenyaDocs(states: [DocState, DocState, DocState, DocState], extra: { regNo: string, pinLine: string, idType: string }): ShopDocument[] {
  return [
    { id: 'registration', name: 'Business registration', meta: `${extra.regNo} · PDF`, required: true, state: states[0], check: 'Name and number match?', highlight: `Reg no: ${extra.regNo}` },
    { id: 'kra-pin', name: 'KRA PIN certificate', meta: 'JPG · 2.1 MB', required: true, state: states[1], check: 'Name and PIN match?', highlight: extra.pinLine },
    { id: 'owner-id', name: 'Owner\'s ID', meta: `${extra.idType} · JPG`, required: true, state: states[2], check: 'Photo and name match the owner?', highlight: 'Name matches the owner on the application' },
    { id: 'health', name: 'Health certificate', meta: 'PDF', required: true, state: states[3], check: 'Valid and not expired?', highlight: 'Valid until 30 Jun 2027' },
    { id: 'permit', name: 'Business permit', meta: 'Not added · optional', required: false, state: 'missing', check: '' },
  ]
}

function sampleApplications(): ShopApplication[] {
  return [
    {
      id: 'yaya-center-kilimani',
      shopId: 's6',
      name: 'Yaya Center Kilimani',
      type: 'Restaurant',
      area: 'Ngong Rd',
      owner: 'Emeka Nwosu',
      payout: 'M-Pesa',
      applied: 'Today, 10:42 AM',
      logo: { initials: 'YAYA', tone: 'navy' },
      approved: false,
      business: {
        address: 'Ngong Rd, opposite Prestige Plaza',
        phone: '+254 721 ••• 882',
        email: 'emeka@lagoskitchen.co.ke',
        payoutLine: 'M-Pesa · +254 721 ••• 882',
        mpesaName: 'EMEKA NWOSU',
      },
      documents: kenyaDocs(['ok', 'pending', 'pending', 'pending'], { regNo: 'BN-2026-118', pinLine: 'PIN: P051 ••• 824K · Name: LAGOS KITCHEN NGONG RD', idType: 'Passport' }),
    },
    {
      id: 'abuja-corner-store',
      shopId: 's8',
      name: 'Abuja Corner Store',
      type: 'Groceries',
      area: 'Westlands',
      owner: 'Hauwa Musa',
      payout: 'Bank + M-Pesa',
      applied: 'Yesterday',
      logo: { initials: 'ABJ', tone: 'amber' },
      approved: false,
      business: {
        address: 'Westlands, Woodvale Grove',
        phone: '+254 733 ••• 401',
        email: 'hauwa@abujacorner.co.ke',
        payoutLine: 'Equity Bank ••• 2291 + M-Pesa',
        mpesaName: 'HAUWA MUSA',
      },
      documents: kenyaDocs(['ok', 'rejected', 'ok', 'ok'], { regNo: 'BN-2026-097', pinLine: 'PIN: A019 ••• 553Q · Name: ABUJA CORNER STORE', idType: 'National ID' })
        .map(doc => (doc.id === 'kra-pin' ? { ...doc, rejectReason: 'The photo is blurry and the PIN can\'t be read. Please upload a clear copy.' } : doc)),
    },
    {
      id: 'royal-pepper-soup-joint',
      shopId: 's9',
      name: 'Royal Pepper Soup Joint',
      type: 'Restaurant',
      area: 'Kileleshwa',
      owner: 'Chuks Obi',
      payout: 'M-Pesa',
      applied: '28 Oct',
      logo: { initials: 'ROYAL', tone: 'green' },
      approved: false,
      business: {
        address: 'Kileleshwa, Othaya Road',
        phone: '+254 712 ••• 930',
        email: 'chuks@royalpeppersoup.co.ke',
        payoutLine: 'M-Pesa · +254 712 ••• 930',
        mpesaName: 'CHUKWUDI OBI',
      },
      documents: kenyaDocs(['ok', 'ok', 'ok', 'ok'], { regNo: 'BN-2026-071', pinLine: 'PIN: P077 ••• 190M · Name: ROYAL PEPPER SOUP JOINT', idType: 'National ID' }),
    },
  ]
}

export function applicationStatus(application: ShopApplication): ApplicationStatus {
  if (application.approved) return 'approved'
  const required = application.documents.filter(doc => doc.required)
  if (required.some(doc => doc.state === 'rejected' || doc.state === 'missing')) return 'waiting'
  if (required.every(doc => doc.state === 'ok')) return 'ready'
  return 'new'
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/** Shops and shop applications (shared state). */
export function useShops() {
  const shops = useState<ShopRow[]>('shops', sampleShops)
  const applications = useState<ShopApplication[]>('shop-applications', sampleApplications)

  const openApplications = computed(() => applications.value.filter(application => !application.approved))

  const counts = computed(() => ({
    all: shops.value.length,
    applications: openApplications.value.length,
    live: shops.value.filter(shop => shop.status === 'live').length,
    suspended: shops.value.filter(shop => shop.status === 'suspended').length,
  }))

  const applicationById = (id: string) => applications.value.find(application => application.id === id)

  function updateDocument(applicationId: string, docId: string, change: Partial<ShopDocument>) {
    applications.value = applications.value.map(application => (application.id === applicationId
      ? { ...application, documents: application.documents.map(doc => (doc.id === docId ? { ...doc, ...change } : doc)) }
      : application))
  }

  async function markDocument(applicationId: string, docId: string, state: 'ok' | 'rejected', reason = '') {
    // TODO: connect API, e.g. $fetch(`/api/admin/applications/${applicationId}/documents/${docId}`, { method: 'PATCH', body: { state, reason } })
    await wait(300)
    updateDocument(applicationId, docId, { state, rejectReason: reason || undefined })
  }

  /** Approving sends the Shop their set-up checklist; the store goes live after they finish it. */
  async function approveApplication(applicationId: string) {
    // TODO: connect API, e.g. $fetch(`/api/admin/applications/${applicationId}/approve`, { method: 'POST' })
    await wait(600)
    const application = applicationById(applicationId)
    applications.value = applications.value.map(item => (item.id === applicationId ? { ...item, approved: true } : item))
    if (application) shops.value = shops.value.map(shop => (shop.id === application.shopId ? { ...shop, status: 'approved' } : shop))
  }

  return { shops, applications, openApplications, counts, applicationById, markDocument, approveApplication }
}
