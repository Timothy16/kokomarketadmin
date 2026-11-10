import { NAIROBI_TIME_ZONE } from './format'

const day = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: NAIROBI_TIME_ZONE })

/** "9:41 AM" in Nairobi time. */
export const formatClock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-US', { timeZone: NAIROBI_TIME_ZONE, hour: 'numeric', minute: '2-digit' })

/** "Just now", "12 min ago", "1 h ago", "Yesterday", "12 Oct" (Nairobi time). */
export function formatAgo(iso: string, now = new Date()) {
  const date = new Date(iso)
  const minutes = Math.max(0, Math.round((now.getTime() - date.getTime()) / 60_000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  if (day(date) === day(now)) return `${Math.floor(minutes / 60)} h ago`
  if (day(date) === day(new Date(now.getTime() - 86_400_000))) return 'Yesterday'
  return date.toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, day: 'numeric', month: 'short' })
}

/** ISO time `minutes` before now (sample data). */
export const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
