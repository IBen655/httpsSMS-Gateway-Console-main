export interface NormalizedPhone {
  /** E.164 number, or null when the input is not a valid number. */
  e164: string | null
  /** True when a local Rwandan number was converted to +250. */
  autoFormatted: boolean
}

export function normalizePhone(input: string): NormalizedPhone {
  const compact = input.replace(/[\s().-]/g, '')

  if (/^07[2389]\d{7}$/.test(compact)) {
    return { e164: `+250${compact.slice(1)}`, autoFormatted: true }
  }

  // Rwandan numbers have exactly 9 digits after +250. This also catches "+2500788...".
  const pattern = compact.startsWith('+250') ? /^\+250[1-9]\d{8}$/ : /^\+[1-9]\d{7,14}$/
  return { e164: pattern.test(compact) ? compact : null, autoFormatted: false }
}
