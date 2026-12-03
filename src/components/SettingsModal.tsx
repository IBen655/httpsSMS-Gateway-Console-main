import { Eye, EyeOff, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { normalizePhone } from '../lib/phone'
import type { GatewaySettings } from '../types'

interface Props {
  settings: GatewaySettings
  /** True when opened because the user tried to send without credentials. */
  prompted: boolean
  onSave: (settings: GatewaySettings) => void
  onClose: () => void
}

/** Mount to open. Always closes through the native dialog so focus is restored. */
export function SettingsModal({ settings, prompted, onSave, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [apiKey, setApiKey] = useState(settings.apiKey)
  const [sender, setSender] = useState(settings.senderNumber)
  const [showKey, setShowKey] = useState(false)
  const [errors, setErrors] = useState<{ apiKey?: string; sender?: string }>({})

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const key = apiKey.trim()
    const { e164 } = normalizePhone(sender)
    // Header values must be plain ASCII, otherwise fetch throws before sending.
    const keyError = !key
      ? 'Enter your httpSMS API key.'
      : /^[\x21-\x7e]+$/.test(key)
        ? undefined
        : 'The API key contains spaces or unsupported characters.'

    if (keyError || !e164) {
      setErrors({
        apiKey: keyError,
        sender: e164 ? undefined : 'Enter a valid number, e.g. +250780000000.',
      })
      return
    }
    onSave({ apiKey: key, senderNumber: e164 })
    close()
  }

  function handleRemove() {
    onSave({ apiKey: '', senderNumber: '' })
    close()
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onMouseDown={(event) => event.target === event.currentTarget && close()}
      aria-labelledby="settings-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md animate-enter rounded-xl border border-line bg-white text-ink shadow-xl backdrop:bg-ink/30"
    >
      <form onSubmit={handleSubmit} noValidate className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="settings-title" className="text-base font-semibold">
              Gateway Settings
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              {prompted
                ? 'Connect your gateway to send messages. Your draft is kept.'
                : 'Credentials for your httpSMS account and paired phone.'}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close settings"
            className="rounded text-slate-400 hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="api-key" className="label">
              API Key
            </label>
            <div className="relative">
              <input
                id="api-key"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={!!errors.apiKey}
                aria-describedby="api-key-hint"
                className="field pr-10 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute inset-y-0 right-0 px-3 text-slate-400 hover:text-ink"
              >
                {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <p
              id="api-key-hint"
              className={`mt-1.5 text-xs ${errors.apiKey ? 'text-red-600' : 'text-muted'}`}
            >
              {errors.apiKey ?? (
                <>
                  Find it at{' '}
                  <a
                    href="https://httpsms.com/settings"
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-accent hover:underline"
                  >
                    httpsms.com/settings
                  </a>
                </>
              )}
            </p>
          </div>

          <div>
            <label htmlFor="sender" className="label">
              Sender Number
            </label>
            <input
              id="sender"
              type="tel"
              value={sender}
              onChange={(event) => setSender(event.target.value)}
              placeholder="+250780000000"
              autoComplete="off"
              aria-invalid={!!errors.sender}
              aria-describedby="sender-hint"
              className="field font-mono"
            />
            <p
              id="sender-hint"
              className={`mt-1.5 text-xs ${errors.sender ? 'text-red-600' : 'text-muted'}`}
            >
              {errors.sender ?? 'The Android phone paired in the httpSMS app.'}
            </p>
          </div>
        </div>

        <p className="mt-5 text-xs text-muted">
          Stored unencrypted in this browser and sent only to httpSMS.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2">
          {(settings.apiKey || settings.senderNumber) && (
            <button
              type="button"
              onClick={handleRemove}
              className="mr-auto text-[13px] font-medium text-red-600 hover:underline"
            >
              Remove
            </button>
          )}
          <button type="button" onClick={close} className="btn-quiet">
            Cancel
          </button>
          <button type="submit" className="btn-primary py-2 text-[13px]">
            Save Settings
          </button>
        </div>
      </form>
    </dialog>
  )
}
