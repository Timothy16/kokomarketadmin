export interface Toast {
  id: number
  message: string
}

/** Short confirmation messages ("Changes saved for Brian."), announced to screen readers. */
export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])

  function dismiss(id: number) {
    toasts.value = toasts.value.filter(toast => toast.id !== id)
  }

  function show(message: string) {
    const id = Date.now() + Math.random()
    toasts.value = [...toasts.value.slice(-2), { id, message }]
    setTimeout(() => dismiss(id), 4000)
  }

  return { toasts, show, dismiss }
}
