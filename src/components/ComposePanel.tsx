import { LoaderCircle, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { normalizePhone } from '../lib/phone'
import { measureSms } from '../lib/segments'

const TEMPLATES = [
  {
    label: 'OTP Verification',
    text: 'clevSMS: Your verification code is 482916. It expires in 5 minutes. Do not share this code with anyone.',
  },
  {
    label: 'Transaction Alert',
    text: 'clevSMS: Payment of RWF 125,000 received on 12 Jan at 14:32. Ref: TX-904417. Thank you for your business.',
  },
  {
    label: 'Meeting Reminder',
    text: 'Reminder: Quarterly Strategy Review tomorrow at 10:00, Boardroom A. Please arrive 5 minutes early.',
  },
]

interface Props {
  sending: boolean
  configured: boolean
  onSetupNeeded: () => void
  /** Resolves to true when the gateway accepted the message. */
  onSend: (to: string, content: string) => Promise<boolean>
}

export function ComposePanel({ sending, configured, onSetupNeeded, onSend }: Props) {
  const [recipient, setRecipient] = useState('')
  const [message, setMessage] = useState('')
  const [showErrors, setShowErrors] = useState(false)

  const phone = normalizePhone(recipient)
  const sms = measureSms(message)
  const recipientError = showErrors && !phone.e164
  const messageError = showErrors && !message.trim()

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (sending) return
    if (!configured) {
      onSetupNeeded()
      return
    }
    if (!phone.e164 || !message.trim()) {
      setShowErrors(true)
      return
    }
    setShowErrors(false)
    // The recipient stays so a presenter can send several messages in a row.
    if (await onSend(phone.e164, message)) setMessage('')
  }

  return (
    <section aria-labelledby="compose-title" className="card">
      <div className="border-b border-line px-6 py-4">
        <h2 id="compose-title" className="text-[15px] font-semibold">
          Dispatch SMS
        </h2>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
        <div>
          <label htmlFor="recipient" className="label">
            Recipient Phone Number
          </label>
          <input
            id="recipient"
            type="tel"
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            disabled={sending}
            placeholder="+250 78X XXX XXX"
            autoComplete="off"
            aria-invalid={recipientError}
            aria-describedby="recipient-hint"
            className="field font-mono"
          />
          <p id="recipient-hint" aria-live="polite" className="mt-1.5 min-h-5 text-xs leading-5">
            {phone.autoFormatted ? (
              <span className="rounded bg-blue-50 px-1.5 py-0.5 font-medium text-blue-700">
                Auto-formatted to <span className="font-mono">{phone.e164}</span>
              </span>
            ) : recipientError ? (
              <span className="text-red-600">
                Enter a 10-digit Rwandan number or an international number starting with +.
              </span>
            ) : (
              <span className="text-muted">Local (078...) or international format</span>
            )}
          </p>
        </div>

        <div>
          <label htmlFor="message" className="label">
            Message Payload
          </label>
          <div className="mb-2.5 flex flex-wrap gap-2">
            {TEMPLATES.map((template) => (
              <button
                key={template.label}
                type="button"
                disabled={sending}
                onClick={() => setMessage(template.text)}
                className="rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-white hover:text-ink"
              >
                {template.label}
              </button>
            ))}
          </div>
          <textarea
            id="message"
            rows={6}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            disabled={sending}
            placeholder="Type your message"
            aria-invalid={messageError}
            aria-describedby="message-hint"
            className="field block resize-y leading-6"
          />
          <div className="mt-2 flex justify-between gap-4 font-mono text-xs text-muted">
            <span>
              {sms.length} / {sms.capacity} chars
            </span>
            <span>
              {sms.unicode && 'Unicode, '}
              {sms.segments} {sms.segments === 1 ? 'segment' : 'segments'}
            </span>
          </div>
          <p id="message-hint" aria-live="polite" className="text-xs text-red-600">
            {messageError && <span className="mt-1.5 block">Enter a message to send.</span>}
          </p>
        </div>

        <button type="submit" disabled={sending} className="btn-primary w-full">
          {sending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
              Dispatching via Gateway...
            </>
          ) : (
            <>
              <Send className="size-4" aria-hidden />
              Send Message
            </>
          )}
        </button>
      </form>
    </section>
  )
}
