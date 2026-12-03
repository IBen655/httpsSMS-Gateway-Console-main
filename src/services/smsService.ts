import type { GatewaySettings, HttpExchange } from '../types'

const ENDPOINT = 'https://api.httpsms.com/v1/messages/send'
const TIMEOUT_MS = 30_000

export interface SendResult {
  ok: boolean
  /** Human-readable reason, set when ok is false. */
  error?: string
  exchange: HttpExchange
}

/** Never throws: network and API failures are returned as `ok: false`. */
export async function sendSms(
  settings: GatewaySettings,
  to: string,
  content: string,
): Promise<SendResult> {
  const body = { content, from: settings.senderNumber, to }
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' }
  const request: HttpExchange['request'] = {
    method: 'POST',
    url: ENDPOINT,
    headers: { 'x-api-key': '••••••••', ...headers },
    body,
  }

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'x-api-key': settings.apiKey, ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const responseBody = parseBody(await response.text())
    return {
      ok: response.ok,
      error: response.ok ? undefined : describeApiError(response.status, responseBody),
      exchange: { request, response: { status: response.status, body: responseBody } },
    }
  } catch (cause) {
    const timedOut = cause instanceof DOMException && cause.name === 'TimeoutError'
    return {
      ok: false,
      error: timedOut
        ? 'httpSMS did not respond in time. The message may still go out, so check the phone before retrying.'
        : 'Could not reach httpSMS. Check your internet connection and try again.',
      exchange: { request, response: null },
    }
  }
}

function parseBody(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function describeApiError(status: number, body: unknown): string {
  if (status === 401 || status === 403) {
    return 'httpSMS rejected the API key. Check it in Gateway Settings.'
  }
  if (status === 429) return 'Too many requests. Wait a moment and try again.'
  if (status >= 500) return `httpSMS is having a problem (HTTP ${status}). Try again shortly.`

  const { message, data } = (body ?? {}) as { message?: unknown; data?: unknown }
  // Validation errors arrive as { data: { field: ["reason", ...] } }.
  if (data && typeof data === 'object') {
    const reasons = Object.values(data)
      .flat()
      .filter((reason) => typeof reason === 'string')
    if (reasons.length > 0) return reasons.join(' ')
  }
  return typeof message === 'string' && message
    ? message
    : `The request was rejected (HTTP ${status}).`
}
