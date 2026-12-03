import { CircleAlert, CircleCheck, X } from 'lucide-react'
import type { Toast } from '../hooks/useToasts'

interface Props {
  toasts: Toast[]
  onDismiss: (id: string) => void
}

export function Toaster({ toasts, onDismiss }: Props) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-2 sm:left-auto"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full animate-enter gap-3 rounded-xl border border-line bg-white p-4 shadow-lg sm:w-96"
        >
          {toast.kind === 'success' ? (
            <CircleCheck className="size-5 shrink-0 text-ok" aria-hidden />
          ) : (
            <CircleAlert className="size-5 shrink-0 text-fail" aria-hidden />
          )}
          <div className="min-w-0 flex-1 text-[13px] leading-5">
            <p className="font-medium">{toast.title}</p>
            <p className="break-words text-muted">{toast.detail}</p>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="self-start rounded text-slate-400 hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
