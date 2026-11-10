/** Part of "What they did"; `strong` parts are bold ("Created admin **Kevin Otieno** with Live orders"). */
export interface LogPart {
  text: string
  strong?: boolean
}

export interface LogEntry {
  id: string
  time: string // "9:41 AM", Nairobi time
  admin: string // username
  module: string
  did: LogPart[]
  device: string
}

const s = (text: string): LogPart => ({ text, strong: true })
const t = (text: string): LogPart => ({ text })

// TODO: connect API. Sample entries from the design (today, newest first).
const SAMPLE: LogEntry[] = [
  { id: 'l1', time: '9:41 AM', admin: 'james.oyewale', module: 'Admin management', did: [t('Created admin '), s('Kevin Otieno'), t(' with Live orders')], device: 'Chrome · Lagos' },
  { id: 'l2', time: '9:38 AM', admin: 'brian.mutua', module: 'Payments', did: [t('Asked to refund '), s('KSh 12,400'), t(' on KM-20512')], device: 'Chrome · Nairobi' },
  { id: 'l3', time: '9:30 AM', admin: 'achieng.odhiambo', module: 'Customer support', did: [t('Logged a call with customer '), s('James O.'), t(' · 4 min')], device: 'Edge · Nairobi' },
  { id: 'l4', time: '9:22 AM', admin: 'kevin.otieno', module: 'Live orders', did: [t('Called '), s('Kitchenette Nairobi'), t(' about KM-20492 (not accepted)')], device: 'Chrome · Nairobi' },
  { id: 'l5', time: '9:12 AM', admin: 'martin.koko', module: 'Approvals', did: [t('Approved payout run '), s('KSh 198,300')], device: 'Safari · Nairobi' },
  { id: 'l6', time: '9:05 AM', admin: 'faith.wanjiru', module: 'Payouts', did: [t('Retried failed payout '), s('KP-1187'), t(' to Equity Bank')], device: 'Chrome · Nairobi' },
  { id: 'l7', time: '8:58 AM', admin: 'james.oyewale', module: 'Vendors', did: [t('Approved vendor '), s('Eko Market Kilimani')], device: 'Chrome · Lagos' },
  { id: 'l8', time: '8:40 AM', admin: 'faith.wanjiru', module: 'Admin', did: [t('Logged in')], device: 'Chrome · Nairobi' },
  { id: 'l9', time: '8:31 AM', admin: 'james.oyewale', module: 'Marketplace settings', did: [t('Set '), s('Liquor & Beverages'), t(' to Coming soon')], device: 'Chrome · Lagos' },
]

/** Activity log entries. Filters, export and paging are display-only until the API exists. */
export function useActivityLog() {
  const { admins } = useAdmins()
  const entries = computed(() => SAMPLE.map(entry => ({
    ...entry,
    person: admins.value.find(admin => admin.username === entry.admin),
  })))
  return { entries }
}
