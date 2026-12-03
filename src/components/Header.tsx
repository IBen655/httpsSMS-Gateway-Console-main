import { Settings } from 'lucide-react'

interface Props {
  configured: boolean
  onOpenSettings: () => void
}

export function Header({ configured, onOpenSettings }: Props) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="size-8" />
          <h1 className="text-[17px] font-semibold tracking-tight">clevSMS</h1>
          <span className="ml-1 hidden rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-medium text-muted sm:inline">
            Gateway Console
          </span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="flex items-center gap-2 text-[13px] font-medium whitespace-nowrap text-muted">
            <span className={`size-2 rounded-full ${configured ? 'bg-ok' : 'bg-warn'}`} />
            {configured ? 'Gateway Configured' : 'Setup Required'}
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Configure API"
            className="btn-quiet"
          >
            <Settings className="size-4 text-muted" aria-hidden />
            <span className="hidden sm:inline">Configure API</span>
          </button>
        </div>
      </div>
    </header>
  )
}
