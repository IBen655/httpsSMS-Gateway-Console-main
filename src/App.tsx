import { useEffect, useState } from 'react'
import { ComposePanel } from './components/ComposePanel'
import { DispatchLog } from './components/DispatchLog'
import { Header } from './components/Header'
import { SettingsModal } from './components/SettingsModal'
import { Toaster } from './components/Toaster'
import { useToasts } from './hooks/useToasts'
import { MAX_LOG_ENTRIES, loadLog, loadSettings, saveLog, saveSettings } from './lib/storage'
import { sendSms } from './services/smsService'
import type { DispatchRecord, GatewaySettings } from './types'

export default function App() {
  const [settings, setSettings] = useState(loadSettings)
  const [log, setLog] = useState(loadLog)
  const [modal, setModal] = useState<'closed' | 'open' | 'prompted'>('closed')
  const [sending, setSending] = useState(false)
  const { toasts, notify, dismiss } = useToasts()

  const configured = Boolean(settings.apiKey && settings.senderNumber)

  useEffect(() => saveLog(log), [log])

  function handleSaveSettings(next: GatewaySettings) {
    setSettings(next)
    saveSettings(next)
    notify({
      kind: 'success',
      title: next.apiKey ? 'Gateway configured' : 'Credentials removed',
      detail: next.apiKey
        ? `Sending from ${next.senderNumber}`
        : 'The API key and sender number were deleted from this browser.',
    })
  }

  async function handleSend(to: string, content: string) {
    setSending(true)
    const timestamp = new Date().toISOString()
    const result = await sendSms(settings, to, content)
    setSending(false)

    const record: DispatchRecord = {
      id: `${timestamp}-${Math.random()}`,
      to,
      content,
      timestamp,
      status: result.ok ? 'sent' : 'failed',
      error: result.error,
      exchange: result.exchange,
    }
    setLog((current) => [record, ...current].slice(0, MAX_LOG_ENTRIES))
    notify(
      result.ok
        ? {
            kind: 'success',
            title: 'Message dispatched',
            detail: `Accepted by the gateway for ${to}`,
          }
        : {
            kind: 'error',
            title: 'Dispatch failed',
            detail: result.error ?? 'Unknown error',
          },
    )
    return result.ok
  }

  return (
    <div className="min-h-dvh">
      <Header configured={configured} onOpenSettings={() => setModal('open')} />
      <main className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
        <div className="min-w-0 lg:col-span-7">
          <ComposePanel
            sending={sending}
            configured={configured}
            onSetupNeeded={() => setModal('prompted')}
            onSend={handleSend}
          />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <DispatchLog records={log} onClear={() => setLog([])} />
        </div>
      </main>
      {modal !== 'closed' && (
        <SettingsModal
          settings={settings}
          prompted={modal === 'prompted'}
          onSave={handleSaveSettings}
          onClose={() => setModal('closed')}
        />
      )}
      <Toaster toasts={toasts} onDismiss={dismiss} />
    </div>
  )
}
