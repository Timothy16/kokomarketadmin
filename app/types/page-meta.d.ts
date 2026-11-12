// Extra page meta read by the admin layout (see CLAUDE.md: SSR titles).
declare module '#app' {
  interface PageMeta {
    /** Top-bar title. A function can use composables. */
    adminTitle?: string | (() => string)
    /** Shown before the title in the top bar: "Admin management › Add admin". */
    adminBreadcrumb?: { label: string, to: string }
    /** The top-bar search shows on most pages; false hides it (e.g. Add admin). */
    adminSearch?: boolean
    /** Tag after the title, e.g. order status "To customer · 14 min". */
    adminTitleTag?: () => { label: string, tone: 'danger' | 'warning' | 'info' | 'success' } | undefined
    /** Overview: Today / This week / This month tabs in the top bar (display only for now). */
    adminPeriods?: boolean
  }
}

export {}
