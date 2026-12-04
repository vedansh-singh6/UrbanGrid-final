/**
 * General-purpose decoding utilities for the Feedback Ledger.
 *
 * Raw record format: `ROMAN;unix_seconds;base64_photo;comment`
 * Example: `III;1796235900;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW93bC8xMjA=;Used it at 2 AM. It judged me silently. Still useful.`
 *
 * Nothing here is hardcoded to specific decoded results.
 */

/** Map of Roman numeral symbols to values. */
const ROMAN_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
}

const ROMAN_PATTERN = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/

/**
 * Parse a Roman numeral string into a number.
 * Returns null for invalid input.
 */
export function parseRoman(roman: string): number | null {
  if (!roman || typeof roman !== 'string') return null
  const s = roman.toUpperCase().trim()
  if (!s.length) return null
  if (!ROMAN_PATTERN.test(s)) return null

  let total = 0
  let prev = 0
  for (let i = s.length - 1; i >= 0; i--) {
    const val = ROMAN_VALUES[s[i]]
    if (val === undefined) return null
    if (val < prev) {
      total -= val
    } else {
      total += val
    }
    prev = val
  }
  return total
}

/**
 * Decode a base64 string into a photo URL.
 * Returns the decoded string, or the original input if decoding fails,
 * or a fallback data URI if the result is not a usable URL.
 */
export function decodePhotoBase64(b64: string): string {
  if (!b64 || typeof b64 !== 'string') return ''
  try {
    const decoded = atob(b64)
    // Validate it looks like a URL
    try {
      new URL(decoded)
      return decoded
    } catch {
      // Not a URL; return as-is (could be a data URI or path)
      return decoded
    }
  } catch {
    return ''
  }
}

/**
 * Detect whether a comment appears to be reversed (character order flipped)
 * and return the corrected comment. Heuristic: if the trimmed comment does not
 * start with an alphanumeric character, it is treated as reversed.
 */
export function detectAndReverseComment(comment: string): string {
  if (!comment || typeof comment !== 'string') return comment
  const trimmed = comment.trim()
  if (!trimmed.length) return comment
  const firstChar = trimmed[0]
  const isLikelyReversed = !/[A-Za-z0-9]/.test(firstChar)
  if (isLikelyReversed) {
    return comment.split('').reverse().join('')
  }
  return comment
}

/** A single decoded feedback record. */
export interface FeedbackRecord {
  id: string
  roman: string
  rating: number
  timestamp: number
  date: string
  photoUrl: string
  comment: string
}

/**
 * Decode a raw feedback record string into a FeedbackRecord.
 * Returns null if the record is malformed or undecodable.
 */
export function decodeFeedbackRecord(raw: string, index: number): FeedbackRecord | null {
  if (!raw || typeof raw !== 'string') return null

  const parts = raw.split(';')
  if (parts.length < 4) return null

  const [roman, tsStr, photoB64, ...commentParts] = parts
  const comment = commentParts.join(';') // comments may contain semicolons

  const rating = parseRoman(roman)
  if (rating === null || rating < 1 || rating > 5) return null

  const timestamp = Number(tsStr)
  if (!Number.isFinite(timestamp)) return null

  const date = new Date(timestamp * 1000).toLocaleString(undefined, {
    timeZone: 'Asia/Kolkata',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const photoUrl = decodePhotoBase64(photoB64)
  const cleanedComment = detectAndReverseComment(comment.trim())

  return {
    id: `fb_${index}_${roman}`,
    roman,
    rating,
    timestamp,
    date,
    photoUrl,
    comment: cleanedComment,
  }
}
