// Extra page meta read by the admin layout (see CLAUDE.md: SSR titles).
interface AdminCrumb { label: string, to: string }

declare module '#app' {
  interface PageMeta {
    /** Top-bar title. A function can use composables. */
    adminTitle?: string | (() => string)
    /**
     * Shown before the title in the top bar: "Admin management › Add admin".
     * A list (or a function returning one) gives several levels: "Riders & logistics › Peter Mwangi › Ride".
     */
    adminBreadcrumb?: AdminCrumb | AdminCrumb[] | (() => AdminCrumb[])
    /** The top-bar search shows on most pages; false hides it (e.g. Add admin). */
    adminSearch?: boolean
    /** Tag after the title, e.g. order status "To customer · 14 min". */
    adminTitleTag?: () => { label: string, tone: 'danger' | 'warning' | 'info' | 'success' | 'neutral' } | undefined
    /** Overview: Today / This week / This month tabs in the top bar (display only for now). */
    adminPeriods?: boolean
    /** A page action in place of search and the bell, e.g. "Statement" on a shop's ledger (display only). */
    adminAction?: { label: string }
    /** Page buttons in the top bar on desktop, in place of search and the bell. */
    adminActions?: 'support-request'
  }
}

export {}
