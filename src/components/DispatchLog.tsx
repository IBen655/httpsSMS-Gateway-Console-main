import { ChevronRight, Inbox } from 'lucide-react'
import { useState } from 'react'
import type { DispatchRecord } from '../types'

interface Props {
  /** Newest first. */
  records: DispatchRecord[]
  onClear: () => void
}

export function DispatchLog({ records, onClear }: Props) {
  return (
    <section aria-labelledby="log-title" className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2 id="log-title" className="text-[15px] font-semibold">
          Transmission Log
        </h2>
        <button
          type="button"
          onClick={onClear}
          disabled={records.length === 0}
          className="text-[13px] font-medium text-muted transition-colors hover:text-ink disabled:opacity-50 disabled:hover:text-muted"
        >
          Clear
        </button>
      </div>

      {records.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-20 text-center">
          <Inbox className="size-6 text-slate-400" strokeWidth={1.5} aria-hidden />
          <p className="mt-3 text-sm font-medium">No messages yet</p>
          <p className="mt-1 text-[13px] text-muted">Messages you send will appear here.</p>
        </div>
      ) : (
        <ul className="max-h-[34rem] space-y-3 overflow-y-auto bg-canvas p-4">
          {records.map((record) => (
            <LogEntry key={record.id} record={record} />
          ))}
        </ul>
      )}
    </section>
  )
}

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function LogEntry({ record }: { record: DispatchRecord }) {
  const [expanded, setExpanded] = useState(false)
  const sent = record.status === 'sent'

  return (
    <li className="rounded-lg border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate font-mono text-[13px] font-medium">{record.to}</span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
            sent ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}
        >
          <span className={`size-1.5 rounded-full ${sent ? 'bg-ok' : 'bg-fail'}`} />
          {sent ? 'Sent' : 'Failed'}
        </span>
      </div>
      <time dateTime={record.timestamp} className="mt-0.5 block text-xs text-muted">
        {timeFormat.format(new Date(record.timestamp))}
      </time>
      <p className="mt-2.5 line-clamp-2 text-[13px] leading-5 break-words text-slate-700">
        {record.content}
      </p>
      {record.error && (
        <p className="mt-1.5 text-xs leading-5 break-words text-red-600">{record.error}</p>
      )}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="mt-2.5 inline-flex items-center gap-1 rounded text-xs font-medium text-muted hover:text-ink"
      >
        <ChevronRight
          className={`size-3.5 transition-transform ${expanded ? 'rotate-90' : ''}`}
          aria-hidden
        />
        {expanded ? 'Hide JSON' : 'View JSON'}
      </button>
      {expanded && (
        <div className="mt-3 space-y-3">
          <JsonBlock title="Request" value={record.exchange.request} />
          <JsonBlock
            title="Response"
            value={record.exchange.response ?? 'No response received'}
          />
        </div>
      )}
    </li>
  )
}

function JsonBlock({ title, value }: { title: string; value: unknown }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-muted">{title}</p>
      <pre className="rounded-md border border-line bg-canvas p-3 font-mono text-[11px] leading-[1.6] break-words whitespace-pre-wrap text-slate-700">
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  )
}
