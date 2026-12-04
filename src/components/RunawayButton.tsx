import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRightFromSquare } from 'lucide-react'
import { useMascot } from '../context/MoodContext'

interface Props {
  onReport: () => void
}

/**
 * The main "Report an Issue" CTA has commitment issues.
 * - First 3 close approaches: it dodges (spring to a random spot in the hero),
 *   each dodge slightly faster, Wardie mocks.
 * - 4th approach: "Fine. You win." then opens the modal.
 * - A11y: always keyboard focusable; Enter/Space opens the modal directly, no dodge
 *   logic on focus. Touch devices: tap opens modal directly (no dodging).
 */
export function RunawayButton({ onReport }: Props) {
  const { sayMock, recordDodge } = useMascot()
  const heroRef = useRef<HTMLDivElement>(null)
  const [dodgeCount, setDodgeCount] = useState(0)
  const [givingUp, setGivingUp] = useState(false)
  const [opened, setOpened] = useState(false)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const touchDevice = useRef<boolean | null>(null)

  const DODGE_LINES = [
    "Too slow!",
    "Is that all you've got?",
    "The pothole is easier to catch than this button.",
  ]

  useEffect(() => {
    touchDevice.current =
      window.matchMedia('(pointer: coarse)').matches || !!('ontouchstart' in window)
  }, [])

  const randomPos = useCallback(() => {
    const hero = heroRef.current
    const vw = window.innerWidth
    const vh = window.innerHeight
    let minX = 24
    let maxX = vw - 180
    let minY = 24
    let maxY = vh - 110

    if (hero) {
      const r = hero.getBoundingClientRect()
      minX = r.left + 14
      maxX = r.right - 180
      minY = r.top + 14
      maxY = r.bottom - 80
    }
    maxX = Math.max(minX + 12, maxX)
    maxY = Math.max(minY + 12, maxY)
    return {
      x: Math.floor(Math.random() * (maxX - minX) + minX),
      y: Math.floor(Math.random() * (maxY - minY) + minY),
    }
  }, [])

  const handleWrapperEnter = useCallback(() => {
    if (touchDevice.current || givingUp || opened) return
    // Touch devices never dodge; tap on the button opens the modal directly.
    if (dodgeCount < 3) {
      const next = dodgeCount + 1
      setDodgeCount(next)
      setPos(randomPos())
      recordDodge()
      // Each dodge is faster (stiffness climbs) — randomPos already spreads wider.
      sayMock(DODGE_LINES[(next - 1) % DODGE_LINES.length])
    } else {
      setGivingUp(true)
      sayMock('Fine. You win.')
      setTimeout(() => {
        if (!opened) {
          setOpened(true)
          onReport()
        }
      }, 1200)
    }
  }, [dodgeCount, givingUp, opened, sayMock, onReport, randomPos, touchDevice])

  const handleClick = useCallback(() => {
    if (opened || givingUp) return
    setOpened(true)
    onReport()
  }, [opened, givingUp, onReport])

  // Each dodge is slightly faster: spring stiffness climbs with every dodge.
  const stiffness = 200 + dodgeCount * 85

  return (
    <div ref={heroRef} className="relative w-full h-full">
      <div
        className="inline-block"
        // Larger hitbox than the button: the cursor gets "close" before touching it.
        onMouseEnter={handleWrapperEnter}
      >
        <motion.button
          animate={{ x: pos.x, y: pos.y }}
          transition={{ type: 'spring', stiffness, damping: 24, mass: 0.9 }}
          onClick={handleClick}
          aria-label={
            'Report an issue. This button playfully dodges your cursor the first few times; ' +
            'keyboard users: Tab to focus, Enter or Space to open the report form directly.'
          }
          className="relative flex items-center gap-2 rounded-2xl border-2 border-brand bg-white px-5 py-2.5 text-brand font-bold text-sm shadow-soft transition hover:shadow-soft-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 active:scale-95"
        >
          <ArrowUpRightFromSquare className="w-4 h-4" />
          Report an Issue
        </motion.button>
      </div>
    </div>
  )
}
