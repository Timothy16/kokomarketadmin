export interface ToastOptions {
  /** A link in the toast, e.g. { label: 'Open', to: '/live-orders/…' }. */
  action?: { label: string, to: string }
  /** 'bell' for reminders; a tick otherwise. */
  icon?: 'check' | 'bell'
  /** How long it stays, in ms (default 4 seconds). */
  duration?: number
}

export interface Toast extends ToastOptions {
  id: number
  message: string
}

/** Short confirmation messages ("Changes saved for Brian."), announced to screen readers. */
export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])

  function dismiss(id: number) {
    toasts.value = toasts.value.filter(toast => toast.id !== id)
  }

  function show(message: string, options: ToastOptions = {}) {
    const id = Date.now() + Math.random()
    toasts.value = [...toasts.value.slice(-2), { id, message, ...options }]
    setTimeout(() => dismiss(id), options.duration ?? 4000)
  }

  return { toasts, show, dismiss }
}
