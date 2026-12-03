import type { DispatchRecord, GatewaySettings } from '../types'

const SETTINGS_KEY = 'clevsms.settings'
const LOG_KEY = 'clevsms.log'
export const MAX_LOG_ENTRIES = 100

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage blocked or full: the app keeps working from memory.
  }
}

export function loadSettings(): GatewaySettings {
  const saved = read(SETTINGS_KEY) as Partial<GatewaySettings> | null
  return {
    apiKey: typeof saved?.apiKey === 'string' ? saved.apiKey : '',
    senderNumber: typeof saved?.senderNumber === 'string' ? saved.senderNumber : '',
  }
}

export const saveSettings = (settings: GatewaySettings) => write(SETTINGS_KEY, settings)

export function loadLog(): DispatchRecord[] {
  const saved = read(LOG_KEY)
  return Array.isArray(saved) ? saved : []
}

export const saveLog = (log: DispatchRecord[]) => write(LOG_KEY, log)
