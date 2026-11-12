import type { ShopLogoInfo } from '~/composables/useShops'

export interface AccountShop {
  name: string
  place: string
  status: { label: string, tone: 'success' | 'info' }
  payout: string
  payoutTiming: string
  commission: string
  thisMonth: string
}

export interface LinkCandidate {
  id: string
  name: string
  line: string
  logo: ShopLogoInfo
  /** Different brand: can't be linked (shown greyed out). */
  otherBrand: boolean
  linkedOn?: string
}

const KITCHENETTE_LOGO: ShopLogoInfo = { src: '/images/demo/kitchenette-logo.png', initials: 'KIT', tone: 'red' }

// TODO: connect API. The Kitchenette account from the design.
const ACCOUNT = {
  id: 'kitchenette',
  name: 'Kitchenette',
  line: 'Kitchenette Foods Ltd · Kenya · owner Adaeze Okafor · +254 712 ••• 678',
  logo: KITCHENETTE_LOGO,
  owner: 'Adaeze Okafor',
  shops: [
    { name: 'Kitchenette Kilimani', place: 'Opposite Yaya Centre', status: { label: 'Live', tone: 'success' }, payout: 'M-Pesa · KES', payoutTiming: 'Instant', commission: '10% · 5%', thisMonth: '412 orders' },
    { name: 'Kitchenette Westlands', place: 'Behind Sarit Centre', status: { label: 'New · review', tone: 'info' }, payout: 'Equity Bank · KES', payoutTiming: 'Daily', commission: '10% · 5%', thisMonth: '—' },
  ] as AccountShop[],
  month: { range: '1–20 Nov', orders: 412, delivery: 318, pickup: 94, sales: 'KSh 984k', commission: 'KSh 87.9k', complaints: 3, closed: 2 },
  details: [
    { label: 'Phone and email', value: 'Both verified' },
    { label: 'Documents', value: '1 of 4 (optional)' },
    { label: 'Packaging fee', value: 'KSh 100 per order' },
    { label: 'Joined', value: '12 Oct 2026' },
  ],
}

const CANDIDATES: LinkCandidate[] = [
  { id: 'kitchenette-lavington', name: 'Kitchenette Lavington', line: 'Ifeoma Nwosu · 1 shop · joined 1 Nov', logo: KITCHENETTE_LOGO, otherBrand: false },
  { id: 'kitchen-naija', name: 'Kitchen Naija Ngong Rd', line: 'Different brand · Emeka N.', logo: { initials: 'KN', tone: 'amber' }, otherBrand: true },
]

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * A brand account (only Kitchenette is designed). Linked accounts start empty so
 * "Link an account" can be tried; after linking, the page matches the design.
 */
export function useShopAccount() {
  const linked = useState<LinkCandidate[]>('kitchenette-linked', () => [])

  async function link(candidate: LinkCandidate) {
    // TODO: connect API, e.g. $fetch('/api/admin/accounts/kitchenette/links', { method: 'POST', body: { id: candidate.id } })
    await wait(500)
    const day = new Date().toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })
    linked.value = [...linked.value, { ...candidate, linkedOn: day }]
  }

  const candidates = computed(() => CANDIDATES.map(candidate => ({
    ...candidate,
    isLinked: linked.value.some(item => item.id === candidate.id),
  })))

  return { account: ACCOUNT, linked, candidates, link }
}
