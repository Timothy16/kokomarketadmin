export type RidersTab = 'live' | 'riders' | 'history'
export type RiderStatus = 'on-ride' | 'online' | 'offline'
export type RideStep = 0 | 1 | 2 | 3 | 4
type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info'

export interface Rider {
  id: string
  name: string
  short: string
  initials: string
  phone: string
  bike: string
  shift: string
  status: RiderStatus
  since: string
  riderSince: string
  week: { rides: number, onTime: number, problems: number, declined: number, today: number, declinedToday: number, problemNote?: string }
}

/** A rider on shift right now (the Live cards). */
export interface LiveRide {
  riderId: string
  /** 0 = waiting for a ride, 1 to shop, 2 at shop, 3 to customer, 4 delivered. */
  step: RideStep
  title: string
  line: string
  order?: string
}

export type DeliveryStage = 'needs-rider' | 'queued' | 'to-shop' | 'at-shop' | 'to-customer' | 'delivered'

export interface Delivery {
  order: string
  shop: string
  landmark: string
  riderId?: string
  riderLine: string
  stage: DeliveryStage
  readyAt: string
  /** "8:04 · 6 min late" / "7:49 · on time". */
  atShop?: { text: string, late: boolean }
}

export interface PastRide {
  order: string
  riderId: string
  route: string
  sub: string
  reachedShop?: { text: string, late: boolean }
  delivered: string
  rideTime: string
  result: 'delivered' | 'problem' | 'declined'
}

export interface RideDetails {
  order: string
  riderId: string
  status: { label: string, tone: 'info' | 'warning' | 'success' }
  step: RideStep
  steps: { title: string, sub: string, state: 'done' | 'current' | 'todo' }[]
  riderLine: string
  distance: string
  pickup: { name: string, line: string }
  dropoff: { name: string, line: string, initial: string }
  next?: { order: string, shop: string, line: string, late: string }
  /** The riders' view of the order exists (Order details design). */
  orderPage?: boolean
}

export interface AssignCandidate {
  riderId: string
  line: string
  tag: { label: string, tone: Tone }
  /** Can't take it: already queued twice, or off shift. */
  disabled: boolean
}

export interface AssignJob {
  order: string
  shop: string
  line: string
  readyAt: string
  warning?: string
  candidates: AssignCandidate[]
}

export const RIDER_STATUS: Record<RiderStatus, { label: string, tone: Tone }> = {
  'on-ride': { label: 'On a ride', tone: 'warning' },
  'online': { label: 'Online', tone: 'success' },
  'offline': { label: 'Offline', tone: 'neutral' },
}

export const STAGE_TEXT: Record<DeliveryStage, string> = {
  'needs-rider': 'Needs a rider',
  'queued': 'Rider queued',
  'to-shop': 'To the shop',
  'at-shop': 'At the shop',
  'to-customer': 'To customer',
  'delivered': 'Delivered',
}

export const RIDE_STEPS = ['To shop', 'At shop', 'To customer', 'Delivered'] as const
export const SHIFTS = ['10 AM – 4 PM', '4 PM – 10 PM', '5 PM – 11 PM', 'Custom'] as const
export type Shift = typeof SHIFTS[number]
export const BIKES = ['KMFG 213C', 'KMEX 774D', 'KMDA 118B', 'KMFG 213C (shared)', 'KMDA 118B (shared)', 'KMEX 774D (shared)'] as const
export type Bike = typeof BIKES[number]

// TODO: connect API. Everything below is sample data from the Riders & logistics design.
const RIDERS: Rider[] = [
  { id: 'peter-mwangi', name: 'Peter Mwangi', short: 'Peter M.', initials: 'PM', phone: '+254 701 ••• 415', bike: 'KMFG 213C', shift: '4 PM – 10 PM', status: 'on-ride', since: '4 PM', riderSince: '14 Oct', week: { rides: 38, onTime: 37, problems: 1, declined: 0, today: 6, declinedToday: 0, problemNote: 'Late at the shop · 12 Nov' } },
  { id: 'john-kariuki', name: 'John Kariuki', short: 'John K.', initials: 'JK', phone: '+254 712 ••• 902', bike: 'KMEX 774D', shift: '4 PM – 10 PM', status: 'on-ride', since: '4 PM', riderSince: '20 Oct', week: { rides: 35, onTime: 33, problems: 0, declined: 1, today: 5, declinedToday: 0 } },
  { id: 'samuel-otieno', name: 'Samuel Otieno', short: 'Samuel O.', initials: 'SO', phone: '+254 733 ••• 118', bike: 'KMDA 118B', shift: '5 PM – 11 PM', status: 'online', since: '5 PM', riderSince: '2 Nov', week: { rides: 29, onTime: 29, problems: 1, declined: 2, today: 4, declinedToday: 1, problemNote: 'Wrong gate · 3 Nov' } },
  { id: 'alice-wambui', name: 'Alice Wambui', short: 'Alice W.', initials: 'AW', phone: '+254 722 ••• 640', bike: 'Shared · KMFG 213C', shift: '8 PM – 11 PM', status: 'offline', since: '8 PM', riderSince: '9 Nov', week: { rides: 12, onTime: 11, problems: 0, declined: 0, today: 0, declinedToday: 0 } },
]

const LIVE: LiveRide[] = [
  { riderId: 'peter-mwangi', step: 3, title: 'KM-20490 · to customer', line: 'Kitchenette Kilimani → Riverside, Kilimani', order: 'KM-20490' },
  { riderId: 'john-kariuki', step: 2, title: 'KM-20484 · at the shop', line: 'Waiting at Kitchenette Kilimani · food ready 7:38', order: 'KM-20484' },
  { riderId: 'samuel-otieno', step: 0, title: 'Waiting for a ride', line: 'Declined KM-20488 at 7:41 · "chain problem, fixed now"' },
]

const DELIVERIES: Delivery[] = [
  { order: 'KM-20488', shop: 'Kitchenette Kilimani', landmark: 'Opposite Yaya Centre', riderLine: 'Samuel declined 7:41', stage: 'needs-rider', readyAt: '8:05 PM' },
  { order: 'KM-20501', shop: 'Suya Spot Lavington', landmark: 'Next to Lavington Mall', riderId: 'peter-mwangi', riderLine: 'After KM-20490', stage: 'queued', readyAt: '7:58 PM', atShop: { text: '8:04 · 6 min late', late: true } },
  { order: 'KM-20490', shop: 'Kitchenette Kilimani', landmark: 'Opposite Yaya Centre', riderId: 'peter-mwangi', riderLine: 'KMFG 213C', stage: 'to-customer', readyAt: '7:56 PM', atShop: { text: '7:49 · on time', late: false } },
  { order: 'KM-20484', shop: 'Kitchenette Kilimani', landmark: 'Opposite Yaya Centre', riderId: 'john-kariuki', riderLine: 'KMEX 774D', stage: 'at-shop', readyAt: '7:38 PM', atShop: { text: '7:35 · on time', late: false } },
  { order: 'KM-20479', shop: 'Mama Put Westlands', landmark: 'Behind Sarit Centre', riderId: 'john-kariuki', riderLine: 'KMEX 774D', stage: 'delivered', readyAt: '7:20 PM', atShop: { text: '7:16 · on time', late: false } },
]

const onTime = (time: string) => ({ text: `${time} · on time`, late: false })

export const HISTORY: PastRide[] = [
  { order: 'KM-20479', riderId: 'john-kariuki', route: 'Mama Put Westlands → Westlands', sub: 'Behind Sarit Centre', reachedShop: onTime('7:16'), delivered: '7:41 PM', rideTime: '21 min', result: 'delivered' },
  { order: 'KM-20476', riderId: 'peter-mwangi', route: 'Suya Spot Lavington → Lavington', sub: 'Next to Lavington Mall', reachedShop: onTime('7:02'), delivered: '7:24 PM', rideTime: '19 min', result: 'delivered' },
  { order: 'KM-20474', riderId: 'samuel-otieno', route: 'Kitchenette Kilimani → Kileleshwa', sub: 'Opposite Yaya Centre', reachedShop: onTime('6:47'), delivered: '7:20 PM', rideTime: '27 min', result: 'delivered' },
  { order: 'KM-20471', riderId: 'john-kariuki', route: 'Eko Market Kilimani → Hurlingham', sub: 'Customer unreachable · returned to shop', reachedShop: onTime('6:40'), delivered: '—', rideTime: '38 min', result: 'problem' },
  { order: 'KM-20468', riderId: 'peter-mwangi', route: 'Kitchenette Kilimani → Kilimani', sub: 'Opposite Yaya Centre', reachedShop: { text: '6:25 · 3 min late', late: true }, delivered: '6:44 PM', rideTime: '18 min', result: 'delivered' },
  { order: 'KM-20465', riderId: 'samuel-otieno', route: 'Mama Put Westlands → Parklands', sub: 'Behind Sarit Centre', reachedShop: onTime('6:05'), delivered: '6:33 PM', rideTime: '25 min', result: 'delivered' },
  { order: 'KM-20461', riderId: 'john-kariuki', route: 'Naija Foodstuff Hub → Kileleshwa', sub: 'Kilimani Road', reachedShop: onTime('5:48'), delivered: '6:12 PM', rideTime: '22 min', result: 'delivered' },
]

export const HISTORY_STATS = { rides: 46, onTime: '43 of 46', late: 3, average: '24 min', problems: 1, problemNote: 'KM-20471 · customer unreachable' }

/** One rider's week (Samuel's from the design; the others are filled from today's rides). */
const RIDER_HISTORY: Record<string, PastRide[]> = {
  'samuel-otieno': [
    { order: 'KM-20488', riderId: 'samuel-otieno', route: 'Kitchenette Kilimani → Kilimani', sub: 'Declined 7:41 PM · "chain problem, fixed now"', delivered: '—', rideTime: '—', result: 'declined' },
    { order: 'KM-20474', riderId: 'samuel-otieno', route: 'Kitchenette Kilimani → Kileleshwa', sub: 'Today', reachedShop: onTime('6:47'), delivered: '7:20 PM', rideTime: '27 min', result: 'delivered' },
    { order: 'KM-20465', riderId: 'samuel-otieno', route: 'Mama Put Westlands → Parklands', sub: 'Today', reachedShop: onTime('6:05'), delivered: '6:33 PM', rideTime: '25 min', result: 'delivered' },
    { order: 'KM-20458', riderId: 'samuel-otieno', route: 'Suya Spot Lavington → Lavington', sub: 'Today', reachedShop: onTime('5:31'), delivered: '5:52 PM', rideTime: '17 min', result: 'delivered' },
    { order: 'KM-20452', riderId: 'samuel-otieno', route: 'Eko Market Kilimani → Hurlingham', sub: 'Today', reachedShop: onTime('5:10'), delivered: '5:36 PM', rideTime: '22 min', result: 'delivered' },
    { order: 'KM-20431', riderId: 'samuel-otieno', route: 'Kitchenette Kilimani → Kilimani', sub: 'Yesterday', reachedShop: onTime('9:02'), delivered: '9:21 PM', rideTime: '16 min', result: 'delivered' },
    { order: 'KM-20424', riderId: 'samuel-otieno', route: 'Naija Foodstuff Hub → Kileleshwa', sub: 'Yesterday', reachedShop: onTime('8:14'), delivered: '8:40 PM', rideTime: '23 min', result: 'delivered' },
  ],
}

export const RESULT_TAG: Record<PastRide['result'], { label: string, tone: Tone }> = {
  delivered: { label: 'Delivered', tone: 'success' },
  problem: { label: 'Problem', tone: 'warning' },
  declined: { label: 'Declined', tone: 'neutral' },
}

const RIDES: Record<string, RideDetails> = {
  'KM-20490': {
    order: 'KM-20490',
    riderId: 'peter-mwangi',
    status: { label: 'To customer · 14 min', tone: 'info' },
    step: 3,
    steps: [
      { title: 'Accepted the ride', sub: '7:33 PM · had to reach the shop by 7:50', state: 'done' },
      { title: 'Reached the shop', sub: '7:49 PM · on time · 16 min from accepting', state: 'done' },
      { title: 'Collected the order', sub: '7:57 PM · waited 8 min · 1 bag checked', state: 'done' },
      { title: 'On the way to the customer', sub: '14 min so far · 3.4 km · usually 15 to 20 min', state: 'current' },
      { title: 'Delivered', sub: 'Peter confirms in the app', state: 'todo' },
    ],
    riderLine: '6 rides today, all on time',
    distance: '3.4 km',
    pickup: { name: 'Kitchenette Kilimani', line: 'Opposite Yaya Centre, Argwings Kodhek Rd' },
    dropoff: { name: 'James O. · +254 722 ••• 310', line: 'Apt 4B, Riverside Gardens, Kilimani · "call at the gate"', initial: 'J' },
    next: { order: 'KM-20501', shop: 'Suya Spot Lavington', line: 'Food ready 7:58 PM · he can reach it about 8:04', late: '6 min late' },
    orderPage: true,
  },
  'KM-20484': {
    order: 'KM-20484',
    riderId: 'john-kariuki',
    status: { label: 'At the shop · 9 min', tone: 'warning' },
    step: 2,
    steps: [
      { title: 'Accepted the ride', sub: '7:21 PM · had to reach the shop by 7:38', state: 'done' },
      { title: 'Reached the shop', sub: '7:35 PM · on time · 14 min from accepting', state: 'done' },
      { title: 'Collected the order', sub: 'Waiting · food ready 7:38', state: 'current' },
      { title: 'On the way to the customer', sub: '2.1 km · usually 10 to 15 min', state: 'todo' },
      { title: 'Delivered', sub: 'John confirms in the app', state: 'todo' },
    ],
    riderLine: '5 rides today, 4 on time',
    distance: '2.1 km',
    pickup: { name: 'Kitchenette Kilimani', line: 'Opposite Yaya Centre, Argwings Kodhek Rd' },
    dropoff: { name: 'Daniel W. · +254 708 ••• 221', line: 'Lavington Green, Block C · "leave with the guard"', initial: 'D' },
  },
}

/** Who can take each job (the design's KM-20488 list, then KM-20501 for "Give to another rider"). */
const ASSIGN: Record<string, AssignJob> = {
  'KM-20488': {
    order: 'KM-20488',
    shop: 'Kitchenette Kilimani',
    line: 'Opposite Yaya Centre · 2× Amala',
    readyAt: '8:05 PM',
    warning: 'Samuel O. said he couldn\'t take it at 7:41 PM: "chain problem". He\'s marked it fixed.',
    candidates: [
      { riderId: 'samuel-otieno', line: 'Free now · last drop-off Kilimani 7:20 PM', tag: { label: 'Free', tone: 'success' }, disabled: false },
      { riderId: 'peter-mwangi', line: 'On KM-20490, then KM-20501 · free about 8:25 PM', tag: { label: '2 rides queued', tone: 'info' }, disabled: true },
      { riderId: 'john-kariuki', line: 'At the shop for KM-20484 · free about 8:05 PM', tag: { label: 'On a ride', tone: 'info' }, disabled: false },
      { riderId: 'alice-wambui', line: 'Shift starts 8 PM', tag: { label: 'Offline', tone: 'neutral' }, disabled: true },
    ],
  },
  'KM-20501': {
    order: 'KM-20501',
    shop: 'Suya Spot Lavington',
    line: 'Next to Lavington Mall · 1× Suya platter',
    readyAt: '7:58 PM',
    warning: 'Peter M. is still on KM-20490. He can reach the shop about 8:04, 6 min late.',
    candidates: [
      { riderId: 'samuel-otieno', line: 'Free now · last drop-off Kilimani 7:20 PM', tag: { label: 'Free', tone: 'success' }, disabled: false },
      { riderId: 'peter-mwangi', line: 'Has it now · free about 8:04 PM', tag: { label: 'Queued', tone: 'info' }, disabled: true },
      { riderId: 'john-kariuki', line: 'At the shop for KM-20484 · free about 8:05 PM', tag: { label: 'On a ride', tone: 'info' }, disabled: false },
      { riderId: 'alice-wambui', line: 'Shift starts 8 PM', tag: { label: 'Offline', tone: 'neutral' }, disabled: true },
    ],
  },
  'KM-20490': {
    order: 'KM-20490',
    shop: 'Kitchenette Kilimani',
    line: 'Collected 7:57 PM · on the way to Riverside, Kilimani',
    readyAt: '7:56 PM',
    warning: 'Peter M. already has the food. A new rider has to meet him to take it over.',
    candidates: [
      { riderId: 'samuel-otieno', line: 'Free now · last drop-off Kilimani 7:20 PM', tag: { label: 'Free', tone: 'success' }, disabled: false },
      { riderId: 'peter-mwangi', line: 'Has it now', tag: { label: 'On a ride', tone: 'info' }, disabled: true },
      { riderId: 'john-kariuki', line: 'At the shop for KM-20484 · free about 8:05 PM', tag: { label: 'On a ride', tone: 'info' }, disabled: false },
      { riderId: 'alice-wambui', line: 'Shift starts 8 PM', tag: { label: 'Offline', tone: 'neutral' }, disabled: true },
    ],
  },
}

export interface NewRider {
  name: string
  phone: string
  bike: Bike
  idNumber: string
  shift: string
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
const initialsOf = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]!.toUpperCase()).join('')
const slug = (name: string) => name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const maskPhone = (local: string) => {
  const digits = local.replace(/\D/g, '')
  return `+254 ${digits.slice(0, 3)} ••• ${digits.slice(-3)}`
}

export function useRiders() {
  const riders = useState<Rider[]>('riders', () => RIDERS.map(rider => ({ ...rider, week: { ...rider.week } })))
  const live = useState<LiveRide[]>('riders-live', () => LIVE.map(ride => ({ ...ride })))
  const deliveries = useState<Delivery[]>('riders-deliveries', () => DELIVERIES.map(delivery => ({ ...delivery })))

  const riderById = (id: string) => riders.value.find(rider => rider.id === id)
  const rideFor = (order: string) => RIDES[order]
  const jobFor = (order: string) => ASSIGN[order]
  const historyFor = (riderId: string) => RIDER_HISTORY[riderId] ?? HISTORY.filter(ride => ride.riderId === riderId)
  /** The status a rider shows on Live: on a ride, or free. */
  const liveStatus = (ride: LiveRide) => (ride.step === 0 ? { label: 'Free', tone: 'success' as const } : { label: 'On a ride', tone: 'info' as const })

  // TODO: connect API.
  async function assign(order: string, riderId: string) {
    await wait(500)
    const rider = riderById(riderId)
    const delivery = deliveries.value.find(item => item.order === order)
    if (!rider || !delivery) return
    Object.assign(delivery, { riderId, riderLine: `Sent ${order === 'KM-20488' ? '7:52' : 'just now'} · ${rider.bike}`, stage: delivery.stage === 'needs-rider' || delivery.stage === 'queued' ? 'to-shop' : delivery.stage })
    const card = live.value.find(ride => ride.riderId === riderId)
    if (card && card.step === 0) Object.assign(card, { step: 1, title: `${order} · to the shop`, line: `${delivery.shop} · food ready ${delivery.readyAt.replace(' PM', '')}`, order })
    rider.status = 'on-ride'
  }

  async function addRider(form: NewRider) {
    await wait(600)
    const local = form.phone.replace(/\D/g, '')
    const rider: Rider = {
      id: slug(form.name),
      name: form.name.trim(),
      short: `${form.name.trim().split(/\s+/)[0]} ${(form.name.trim().split(/\s+/)[1] ?? '')[0] ?? ''}.`.replace(' .', ''),
      initials: initialsOf(form.name),
      phone: maskPhone(local),
      bike: form.bike.endsWith('(shared)') ? `Shared · ${form.bike.replace(' (shared)', '')}` : form.bike,
      shift: form.shift,
      status: 'offline',
      since: '',
      riderSince: 'today',
      week: { rides: 0, onTime: 0, problems: 0, declined: 0, today: 0, declinedToday: 0 },
    }
    riders.value = [...riders.value, rider]
    // The PIN is shown once; the rider changes it on first login.
    const pin = String(1000 + Math.floor(Math.random() * 9000))
    return { rider, pin }
  }

  async function updateRider(id: string, change: { bike: string, shift: string }) {
    await wait(500)
    const rider = riderById(id)
    if (rider) Object.assign(rider, change)
  }

  return { riders, live, deliveries, riderById, rideFor, jobFor, historyFor, liveStatus, assign, addRider, updateRider }
}
