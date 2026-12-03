import { useCallback, useState } from 'react'

export interface Toast {
  id: string
  kind: 'success' | 'error'
  title: string
  detail: string
}

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = `${Date.now()}-${Math.random()}`
      setToasts((current) => [...current.slice(-2), { ...toast, id }])
      setTimeout(() => dismiss(id), toast.kind === 'error' ? 8000 : 5000)
    },
    [dismiss],
  )

  return { toasts, notify, dismiss }
}
