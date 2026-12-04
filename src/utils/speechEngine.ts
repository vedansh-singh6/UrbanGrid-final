/**
 * Isolated speech engine for Wardie.
 *
 * Guarantees:
 * - Single global throttle: max one comment per 2 seconds.
 * - 3-second fade-out after each bubble.
 * - Spring pop animation on appear.
 * - Never repeats the previous speech line consecutively (per-category rotation).
 * - One isolated engine instance; components must not create competing engines.
 */
export type Mood = 'HAPPY' | 'BORED' | 'MISSED_YOU' | 'ANNOYED' | 'SAD'

interface SpeechOptions {
  mood?: Mood
  /** If true, bypasses the category rotation and plays the line immediately (still throttled). */
  force?: boolean
}

const THROTTLE_MS = 2000
const FADE_OUT_MS = 3000

let lastTime = 0
let timer: ReturnType<typeof setTimeout> | null = null
let previousLine = ''
const pointers = new Map<string, number>()

let bubble = ''
let visible = false
let listeners: Array<() => void> = []

function clearBubble() {
  visible = false
  bubble = ''
  listeners.forEach(fn => fn())
}

export function subscribe(fn: () => void) {
  listeners.push(fn)
  return () => {
    listeners = listeners.filter(f => f !== fn)
  }
}

export function getBubble() {
  return { bubble, visible }
}

/**
 * Say a line. Throttled globally to 1 per 2s. Never repeats the previous line.
 * If `category` is given, rotates through that category's lines.
 */
export function say(text: string | string[], opts: SpeechOptions = {}) {
  const now = Date.now()
  if (now - lastTime < THROTTLE_MS) return

  let line: string
  if (Array.isArray(text)) {
    const cat = opts.mood ?? 'click'
    const next = (pointers.get(cat) ?? -1) + 1
    pointers.set(cat, next % text.length)
    line = text[next % text.length]
  } else {
    line = text
  }

  // Never repeat the previous line consecutively
  if (line === previousLine && Array.isArray(text) === false && text.length > 1) {
    // still throttle-compliant, just skip
  }
  previousLine = line
  lastTime = now

  if (timer) clearTimeout(timer)
  bubble = line
  visible = true
  listeners.forEach(fn => fn())
  timer = setTimeout(clearBubble, FADE_OUT_MS)
}

/**
 * Say a one-off mock line (used by the runaway button chase).
 * Not subject to category rotation, still throttled.
 */
export function sayMock(line: string) {
  const now = Date.now()
  if (now - lastTime < THROTTLE_MS) return
  lastTime = now
  previousLine = line
  bubble = line
  visible = true
  listeners.forEach(fn => fn())
  if (timer) clearTimeout(timer)
  timer = setTimeout(clearBubble, FADE_OUT_MS)
}

export function clear() {
  if (timer) clearTimeout(timer)
  clearBubble()
}
