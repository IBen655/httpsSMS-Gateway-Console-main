const GSM_BASIC = new Set(
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?' +
    '¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà',
)
/** These take two characters each in GSM-7. */
const GSM_EXTENDED = new Set('^{}\\[~]|€\f')

export interface SegmentInfo {
  length: number
  /** Characters that fit in the current number of segments. */
  capacity: number
  segments: number
  unicode: boolean
}

/** Standard SMS limits: 160/153 characters per segment in GSM-7, 70/67 in Unicode. */
export function measureSms(text: string): SegmentInfo {
  let length = 0
  let unicode = false
  for (const char of text) {
    if (GSM_BASIC.has(char)) length += 1
    else if (GSM_EXTENDED.has(char)) length += 2
    else {
      unicode = true
      break
    }
  }
  if (unicode) length = text.length

  const [single, multi] = unicode ? [70, 67] : [160, 153]
  const segments = length <= single ? 1 : Math.ceil(length / multi)
  return { length, capacity: segments === 1 ? single : segments * multi, segments, unicode }
}
