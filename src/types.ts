export interface GatewaySettings {
  apiKey: string
  /** Paired Android gateway number in E.164 format. */
  senderNumber: string
}

export interface HttpExchange {
  request: {
    method: 'POST'
    url: string
    /** The API key is always masked here, so it is safe to display and store. */
    headers: Record<string, string>
    body: { content: string; from: string; to: string }
  }
  /** null when no HTTP response was received (offline, timeout). */
  response: { status: number; body: unknown } | null
}

export interface DispatchRecord {
  id: string
  to: string
  content: string
  /** ISO 8601 */
  timestamp: string
  status: 'sent' | 'failed'
  error?: string
  exchange: HttpExchange
}
