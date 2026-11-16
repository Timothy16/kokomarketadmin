import type { ShopLogoInfo } from '~/composables/useShops'

export type PayoutsTab = 'due' | 'all' | 'failed' | 'balances'
export type PayoutTiming = 'Instant' | 'Daily' | 'Weekly' | 'Monthly'
type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

/** Where a payout goes: "M-Pesa · 104" or a bank "KCB · 2291". */
export interface PayoutDestination {
  kind: 'mpesa' | 'bank'
  label: string
}

export interface PayoutShop {
  id: string
  name: string
  /** Landmark under the name on Due today ("Behind Sarit Centre"). */
  landmark: string
  /** Brand line on Shop balances ("Kitchenette · Adaeze Okafor"). */
  brand: string
  logo: ShopLogoInfo
  timing: PayoutTiming
  to: PayoutDestination
}

export interface DueRow {
  shopId: string
  orders: number | null
  payNow: number
  held: number
  status: { label: string, tone: Tone }
  /** Failed yesterday and joins today's run again. */
  retry?: boolean
}

export interface PayoutRow {
  id: string
  time: string
  shopId: string
  type: 'Instant' | 'Daily run'
  detail: string
  amount: number
  status: 'paid' | 'retrying' | 'failed'
}

export interface FailedRow {
  id: string
  time: string
  shopId: string
  detail: string
  problem: string
  note: string
  amount: number
  /** Bank / M-Pesa problem → Retry now; the shop fixed its details → already in today's run. */
  fix: 'retry' | 'in-run'
  /** "Send to Equity": the shop's other payout account. */
  otherAccount?: string
}

export interface BalanceRow {
  shopId: string
  currency: 'KES' | 'NGN'
  owed: number
  held: number
  paidThisMonth: number
  kokoEarned: number
}

export type LedgerType = 'order' | 'refund' | 'hold' | 'payout'
export interface LedgerEntry {
  id: string
  time: string
  type: LedgerType
  what: string
  in?: number
  out?: number
  balance: number
}

export const PAYOUT_STATUS: Record<PayoutRow['status'], { label: string, tone: Tone }> = {
  paid: { label: 'Paid', tone: 'success' },
  retrying: { label: 'Retrying', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
}

export const LEDGER_TYPE: Record<LedgerType, { label: string, tone: Tone }> = {
  order: { label: 'Order', tone: 'success' },
  refund: { label: 'Refund', tone: 'danger' },
  hold: { label: 'On hold', tone: 'warning' },
  payout: { label: 'Payout', tone: 'info' },
}

/** "KSh 65k" for the payout run card. */
export const formatKshShort = (amount: number) => `KSh ${Math.round(amount / 1000)}k`

const KITCHENETTE_LOGO: ShopLogoInfo = { src: '/images/demo/kitchenette-logo.png', initials: 'KITCH.', tone: 'dark' }

// TODO: connect API. Everything below is sample data from the Payouts & earnings design.
const SHOPS: PayoutShop[] = [
  { id: 'kitchenette-kilimani', name: 'Kitchenette Kilimani', landmark: 'Kilimani', brand: 'Kitchenette · Adaeze Okafor', logo: KITCHENETTE_LOGO, timing: 'Instant', to: { kind: 'mpesa', label: 'M-Pesa · 678' } },
  { id: 'kitchenette-westlands', name: 'Kitchenette Westlands', landmark: 'Westlands', brand: 'Kitchenette · Adaeze Okafor', logo: KITCHENETTE_LOGO, timing: 'Instant', to: { kind: 'mpesa', label: 'M-Pesa · 678' } },
  { id: 'mama-put-westlands', name: 'Mama Put Westlands', landmark: 'Behind Sarit Centre', brand: 'Mama Put', logo: { initials: 'MAMA', tone: 'brown' }, timing: 'Daily', to: { kind: 'mpesa', label: 'M-Pesa · 104' } },
  { id: 'naija-foodstuff-hub', name: 'Naija Foodstuff Hub', landmark: 'Kilimani Road', brand: 'Naija Foodstuff', logo: { initials: 'NAIJA', tone: 'green' }, timing: 'Daily', to: { kind: 'bank', label: 'KCB · 2291' } },
  { id: 'lagos-kitchen', name: 'Lagos Kitchen', landmark: 'Hurlingham', brand: 'Lagos Kitchen', logo: { initials: 'LAGOS', tone: 'dark' }, timing: 'Daily', to: { kind: 'mpesa', label: 'M-Pesa · 882' } },
  { id: 'suya-spot-lavington', name: 'Suya Spot Lavington', landmark: 'Next to Lavington Mall', brand: 'Suya Spot', logo: { initials: 'SUYA', tone: 'red' }, timing: 'Daily', to: { kind: 'mpesa', label: 'M-Pesa · 551' } },
  { id: 'abuja-corner-store', name: 'Abuja Corner Store', landmark: 'Westlands', brand: 'Abuja Corner', logo: { initials: 'ABJ', tone: 'brown' }, timing: 'Daily', to: { kind: 'bank', label: 'Equity · 7731' } },
  { id: 'eko-market-kilimani', name: 'Eko Market Kilimani', landmark: 'Kilimani', brand: 'Eko Market', logo: { initials: 'EKO', tone: 'red' }, timing: 'Daily', to: { kind: 'mpesa', label: 'M-Pesa · 330' } },
]

const DUE: DueRow[] = [
  { shopId: 'mama-put-westlands', orders: 11, payNow: 26_900, held: 2_780, status: { label: 'Ready', tone: 'success' } },
  { shopId: 'naija-foodstuff-hub', orders: 9, payNow: 29_050, held: 0, status: { label: 'Ready', tone: 'success' } },
  { shopId: 'lagos-kitchen', orders: 8, payNow: 15_400, held: 0, status: { label: 'Ready', tone: 'success' } },
  { shopId: 'suya-spot-lavington', orders: 7, payNow: 13_600, held: 1_200, status: { label: 'Suspension asked', tone: 'warning' } },
  { shopId: 'abuja-corner-store', orders: null, payNow: 27_300, held: 0, status: { label: 'Retry · name fixed', tone: 'warning' }, retry: true },
  { shopId: 'eko-market-kilimani', orders: 5, payNow: 9_100, held: 0, status: { label: 'Ready', tone: 'success' } },
]

const PAYOUTS: PayoutRow[] = [
  { id: 'KP-5531', time: 'Today, 8:41 PM', shopId: 'kitchenette-kilimani', type: 'Instant', detail: 'Order KM-20488', amount: 2_300, status: 'paid' },
  { id: 'KP-5530', time: 'Today, 8:36 PM', shopId: 'kitchenette-westlands', type: 'Instant', detail: 'Order KM-20487', amount: 1_450, status: 'paid' },
  { id: 'KP-5528', time: 'Today, 8:12 PM', shopId: 'kitchenette-kilimani', type: 'Instant', detail: 'Order KM-20486 · KSh 900 held', amount: 800, status: 'paid' },
  { id: 'KP-5507', time: 'Today, 2:10 PM', shopId: 'kitchenette-kilimani', type: 'Instant', detail: 'Order KM-20462', amount: 3_100, status: 'retrying' },
  { id: 'KP-5482', time: 'Yesterday, 6:00 PM', shopId: 'mama-put-westlands', type: 'Daily run', detail: '12 orders', amount: 28_300, status: 'paid' },
  { id: 'KP-5481', time: 'Yesterday, 6:00 PM', shopId: 'naija-foodstuff-hub', type: 'Daily run', detail: '10 orders', amount: 31_200, status: 'paid' },
  { id: 'KP-5479', time: 'Yesterday, 6:00 PM', shopId: 'abuja-corner-store', type: 'Daily run', detail: '9 orders', amount: 27_300, status: 'failed' },
]

const FAILED: FailedRow[] = [
  { id: 'KP-5507', time: 'Today, 2:10 PM', shopId: 'kitchenette-kilimani', detail: 'Instant · order KM-20462', problem: 'M-Pesa was down', note: 'Retrying every 15 minutes · 4 tries so far', amount: 3_100, fix: 'retry', otherAccount: 'Equity' },
  { id: 'KP-5479', time: 'Yesterday, 6:00 PM', shopId: 'abuja-corner-store', detail: 'Daily run · 9 orders', problem: 'Account name didn\'t match', note: 'Shop fixed the name today · added to the 6 PM run', amount: 27_300, fix: 'in-run' },
]

const BALANCES: BalanceRow[] = [
  { shopId: 'kitchenette-kilimani', currency: 'KES', owed: 6_100, held: 900, paidThisMonth: 142_750, kokoEarned: 24_900 },
  { shopId: 'kitchenette-westlands', currency: 'KES', owed: 0, held: 0, paidThisMonth: 18_400, kokoEarned: 3_350 },
  { shopId: 'mama-put-westlands', currency: 'KES', owed: 26_900, held: 2_780, paidThisMonth: 268_300, kokoEarned: 46_100 },
  { shopId: 'naija-foodstuff-hub', currency: 'KES', owed: 29_050, held: 0, paidThisMonth: 301_900, kokoEarned: 38_700 },
  { shopId: 'lagos-kitchen', currency: 'KES', owed: 15_400, held: 0, paidThisMonth: 154_200, kokoEarned: 27_800 },
  { shopId: 'suya-spot-lavington', currency: 'KES', owed: 13_600, held: 1_200, paidThisMonth: 121_650, kokoEarned: 21_400 },
  { shopId: 'abuja-corner-store', currency: 'KES', owed: 27_300, held: 0, paidThisMonth: 163_800, kokoEarned: 22_950 },
  { shopId: 'eko-market-kilimani', currency: 'KES', owed: 9_100, held: 0, paidThisMonth: 77_600, kokoEarned: 29_100 },
]

/** Kitchenette's ledger (the one shop ledger in the design). */
const LEDGER: LedgerEntry[] = [
  { id: 'l1', time: 'Today 7:52 PM', type: 'order', what: 'KM-20481 delivered · waiting for customer', in: 2_400, balance: 31_500 },
  { id: 'l2', time: 'Today 6:15 PM', type: 'order', what: 'KM-20470 confirmed by customer', in: 2_900, balance: 29_100 },
  { id: 'l3', time: 'Today 4:41 PM', type: 'refund', what: 'KM-20388 · 1 item missing (KC-1042)', out: 900, balance: 26_200 },
  { id: 'l4', time: 'Today 2:10 PM', type: 'hold', what: 'KM-20419 problem case opened', out: 1_200, balance: 27_100 },
  { id: 'l5', time: 'Yesterday 6 PM', type: 'payout', what: 'KP-1196 · M-Pesa SKV4H7Q2LM', out: 36_250, balance: 28_300 },
  { id: 'l6', time: 'Yesterday 8:20 PM', type: 'order', what: 'KM-20431 · 3× Jollof rice & chicken', in: 4_350, balance: 64_550 },
  { id: 'l7', time: 'Yesterday 7:40 PM', type: 'order', what: 'KM-20377 · Jollof rice & chicken', in: 1_150, balance: 60_200 },
]

/** The shop whose ledger is designed; other shops show "Coming soon". */
export const LEDGER_SHOP = 'kitchenette-kilimani'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/** Payouts to shops: today's run, every payout, failures, balances and a shop's ledger. */
export function usePayouts() {
  const shopById = (id: string) => SHOPS.find(shop => shop.id === id)!

  // Due today: the run is everything ticked. Sent once it goes to Approvals.
  const selected = useState<string[]>('payouts-selected', () => DUE.map(row => row.shopId))
  const runSent = useState('payouts-run-sent', () => false)

  const run = computed(() => {
    const rows = DUE.filter(row => selected.value.includes(row.shopId))
    const by = (kind: PayoutDestination['kind']) => rows.filter(row => shopById(row.shopId).to.kind === kind)
    const sum = (list: DueRow[], key: 'payNow' | 'held') => list.reduce((total, row) => total + row[key], 0)
    return {
      shops: rows.length,
      total: sum(rows, 'payNow'),
      held: sum(rows, 'held'),
      mpesa: { count: by('mpesa').length, total: sum(by('mpesa'), 'payNow') },
      bank: { count: by('bank').length, total: sum(by('bank'), 'payNow') },
      retries: rows.filter(row => row.retry).length,
    }
  })

  async function sendRun() {
    const { addRequest } = useApprovals()
    await addRequest({
      kind: 'payout',
      label: 'Payout run',
      title: `Today's 6 PM payout · ${run.value.shops} shops`,
      description: `${formatKsh(run.value.held)} held for complaints. ${run.value.retries ? `${run.value.retries} retry from yesterday.` : ''}`.trim(),
      amount: run.value.total,
    })
    runSent.value = true
  }

  async function retry(id: string) {
    // TODO: connect API, e.g. $fetch(`/api/admin/payouts/${id}/retry`, { method: 'POST' })
    await wait(600)
    return id
  }

  // KPI cards from the design (TODO: connect API).
  const allStats = { paidToday: 96_400, instantToday: 62, goingOut: 121_350, dueShops: 6, notThrough: 3_100, retrying: 1, paidMonth: 1_248_600, total: 68 }
  const balanceStats = { owed: 127_450, owedShops: 8, held: 4_880, cases: 3, paidMonth: 1_248_600, kokoEarned: 214_300 }
  const ledgerStats = { owed: 31_500, held: 7_000, heldNote: '3 unconfirmed · 1 case', paidMonth: 142_750, payouts: 3, kokoEarned: 8_840 }

  return {
    shopById,
    due: DUE,
    payouts: PAYOUTS,
    failed: FAILED,
    balances: BALANCES,
    ledger: LEDGER,
    selected,
    run,
    runSent,
    sendRun,
    retry,
    allStats,
    balanceStats,
    ledgerStats,
  }
}
