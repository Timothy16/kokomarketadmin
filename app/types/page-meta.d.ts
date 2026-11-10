// Extra page meta read by the admin layout (see CLAUDE.md: SSR titles).
declare module '#app' {
  interface PageMeta {
    /** Top-bar title. A function can use composables. */
    adminTitle?: string | (() => string)
  }
}

export {}
