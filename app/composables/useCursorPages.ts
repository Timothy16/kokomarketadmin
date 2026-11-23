import type { MaybeRefOrGetter } from 'vue'

interface CursorPage<T> {
  items: T[]
  nextCursor: string | null
}

/**
 * Next / Previous pages of an API list that pages with `?after=<nextCursor>`.
 * A cursor works only with the filters it came from, so new filters start again at page 1.
 */
export function useCursorPages<T>(key: string, path: string, filters: MaybeRefOrGetter<Record<string, string | undefined>>, pageSize = 25) {
  const api = useApi()
  /** Cursors of the pages before this one; empty on page 1. */
  const cursors = ref<string[]>([])

  // Sync, so the new filter and the reset reach the request together (one request, from page 1).
  watch(() => JSON.stringify(toValue(filters)), () => {
    cursors.value = []
  }, { flush: 'sync' })

  const query = computed(() => ({ limit: pageSize, after: cursors.value.at(-1), ...toValue(filters) }))

  const page = useAsyncData(key, () => api<CursorPage<T>>(path, { query: query.value }), {
    watch: [query],
    lazy: true,
    default: () => ({ items: [], nextCursor: null }) as CursorPage<T>,
  })

  const items = computed(() => page.data.value.items)
  const hasNext = computed(() => !!page.data.value.nextCursor)
  const hasPrevious = computed(() => cursors.value.length > 0)

  function next() {
    const cursor = page.data.value.nextCursor
    if (cursor && !page.pending.value) cursors.value = [...cursors.value, cursor]
  }

  function previous() {
    if (!page.pending.value) cursors.value = cursors.value.slice(0, -1)
  }

  return { items, pending: page.pending, error: page.error, refresh: page.refresh, hasNext, hasPrevious, next, previous }
}
