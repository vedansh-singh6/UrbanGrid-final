import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { getBubble, say as sayLine, sayMock, subscribe, type Mood } from '../utils/speechEngine'

export type MoodAction = 'click' | 'scrollBottom' | 'typing' | 'hoverCard' | 'copy' | 'dblclick' | 'resize'

interface MoodContextValue {
  mood: Mood
  setMood: (mood: Mood) => void
  /** Set a baseline mood only if it outranks the current active mood. */
  setBaselineMood: (mood: Mood) => void
  /** Say a reactive comment for a given action (throttled, mood-aware). */
  say: (action: MoodAction, opts?: { mood?: Mood }) => void
  /** Say a one-off line (used by the runaway button chase). */
  sayMock: (line: string) => void
  bubble: string
  visible: boolean
  /** Record a Runaway Button dodge (triggers ANNOYED after 2+). */
  recordDodge: () => void
}

const MoodContext = createContext<MoodContextValue | null>(null)

/** Mood priority order (higher number = higher priority). */
const MOOD_PRIORITY: Record<Mood, number> = {
  HAPPY: 0,
  SAD: 1,
  BORED: 2,
  ANNOYED: 3,
  MISSED_YOU: 4,
}

/** Action → category lines used by the speech engine. */
const ACTION_LINES: Record<MoodAction, string[]> = {
  click: [
    "Clicking things won't fill the pothole faster.",
    "Bold of you to assume that button does anything.",
    "Click, click, click. Meanwhile, the streets stay broken.",
    "I love your enthusiasm. Now go report something.",
  ],
  scrollBottom: [
    "You reached the bottom. The potholes sure didn't.",
    "Congrats, you scrolled. Want a medal? The roads don't have one.",
    "Bottom of the page. Still no pavement fixes.",
  ],
  typing: [
    "Typing harder won't fill the pothole faster.",
    "Fixing typos AND streets? Impressive.",
    "Your keyboard is working harder than the city crew.",
    "Spell-check won't patch asphalt.",
  ],
  hoverCard: [
    "Yes, it's ugly. That's the point.",
    "Staring at it won't patch it, pal.",
    "Look away, it's embarrassing.",
    "I agree. It's hideous. Now do something about it.",
  ],
  copy: [
    "Stealing my data? It's public anyway.",
    "Copy that. Literally.",
    "Go on, copy it. I'm not hiding anything.",
  ],
  dblclick: [
    "Double the clicks, zero the pothole fixes.",
    "Two clicks and still no asphalt in sight.",
    "Eager, aren't we?",
  ],
  resize: [
    "Even the window needs a makeover.",
    "Resizing won't resize the bureaucracy.",
    "Make the window bigger. I dare you.",
  ],
}

/** Mood-specific idle lines that rotate while the mood is active. */
const MOOD_LINES: Record<Mood, string[]> = {
  HAPPY: [
    "Another day, another pothole. Joy.",
    "I'm grinning. It's contractual.",
    "Fixing things is practically my hobby.",
  ],
  BORED: [
    "Hello? Blink twice if you're alive.",
    "I've stared at this pothole longer than you've stared at me.",
    "Is anyone still there, or just the wind?",
  ],
  MISSED_YOU: [
    "BACK? I aged a decade waiting.",
    "Oh NOW you care about civic duty.",
    "You're back. The potholes missed you too.",
  ],
  ANNOYED: [
    "The button does that. It's in its contract.",
    "I warned you about the button.",
    "Pick a lane. Preferably not a pothole.",
  ],
  SAD: [
    "Nobody reported anything today.",
    "Even the bins feel ignored.",
    "I suppose silence is a kind of fix.",
  ],
}

export function useMood() {
  const ctx = useContext(MoodContext)
  if (!ctx) throw new Error('useMood must be used within MoodProvider')
  return ctx
}

/** Backwards-compatible alias for existing components. */
export function useMascot() {
  return useMood()
}

export function MoodProvider({ children }: { children: ReactNode }) {
  const [mood, setMoodState] = useState<Mood>('HAPPY')

  const lastInteraction = useRef(Date.now())
  const idleTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const hiddenSince = useRef<number | null>(null)
  const annoyedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dodgeCount = useRef(0)

  const { bubble, visible } = getBubble()

  const setMood = useCallback((next: Mood) => {
    setMoodState(next)
  }, [])

  const setBaselineMood = useCallback((candidate: Mood) => {
    if (MOOD_PRIORITY[candidate] >= MOOD_PRIORITY[mood]) {
      setMoodState(candidate)
    }
  }, [mood])

  const clearAnnoyed = useCallback(() => {
    if (annoyedTimer.current) clearTimeout(annoyedTimer.current)
  }, [])

  // Re-render when bubble changes so Wardie reflects new speech
  useEffect(() => {
    const unsub = subscribe(() => {
      setMoodState(prev => prev)
    })
    return unsub
  }, [])

  // Idle timer → BORED after 15s without interaction (unless higher-priority mood active)
  useEffect(() => {
    const resetIdle = () => {
      lastInteraction.current = Date.now()
      if (mood === 'BORED') {
        setMoodState('HAPPY')
      }
    }

    const tick = () => {
      const now = Date.now()
      const idleMs = now - lastInteraction.current
      if (
        idleMs > 15000 &&
        mood !== 'ANNOYED' &&
        mood !== 'MISSED_YOU' &&
        mood !== 'BORED'
      ) {
        setMoodState('BORED')
      }
    }

    const events = ['mousemove', 'keydown', 'scroll', 'click']
    events.forEach(ev => document.addEventListener(ev, resetIdle, { passive: true }))

    idleTimer.current = setInterval(tick, 1000)

    return () => {
      events.forEach(ev => document.removeEventListener(ev, resetIdle))
      if (idleTimer.current) clearInterval(idleTimer.current)
    }
  }, [mood, setMoodState])

  // Visibility → MISSED YOU when returning after >5s hidden
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        hiddenSince.current = Date.now()
      } else if (hiddenSince.current) {
        const hiddenMs = Date.now() - hiddenSince.current
        hiddenSince.current = null
        if (hiddenMs > 5000 && mood !== 'ANNOYED') {
          setMoodState('MISSED_YOU')
        }
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [setMoodState, mood])

  // Record a runaway button dodge → ANNOYED after 2+, active 10s
  const recordDodge = useCallback(() => {
    dodgeCount.current += 1
    if (dodgeCount.current >= 2 && mood !== 'MISSED_YOU') {
      setMoodState('ANNOYED')
      clearAnnoyed()
      annoyedTimer.current = setTimeout(() => {
        dodgeCount.current = 0
        if (mood === 'ANNOYED') {
          setMoodState('HAPPY')
        }
      }, 10000)
    }
  }, [mood, clearAnnoyed, setMoodState])

  const say = useCallback(
    (action: MoodAction, opts: { mood?: Mood } = {}) => {
      const lines = ACTION_LINES[action]
      const targetMood = opts.mood ?? mood
      const lineSet =
        targetMood !== 'HAPPY' && MOOD_LINES[targetMood]
          ? [...MOOD_LINES[targetMood], ...lines]
          : lines
      sayLine(lineSet, { mood: targetMood })
    },
    [mood],
  )

  const sayMockBound = useCallback((line: string) => {
    sayMock(line)
  }, [])

  const value = useMemo(
    () => ({
      mood,
      setMood,
      setBaselineMood,
      say,
      sayMock: sayMockBound,
      bubble,
      visible,
      recordDodge,
    }),
    [mood, setMood, setBaselineMood, say, sayMockBound, bubble, visible, recordDodge],
  )

  return <MoodContext.Provider value={value}>{children}</MoodContext.Provider>
}
