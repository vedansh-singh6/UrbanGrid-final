import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMood } from '../context/MoodContext'

export type WardieMood = 'HAPPY' | 'BORED' | 'MISSED_YOU' | 'ANNOYED' | 'SAD'

const MOOD_BADGE: Record<WardieMood, { label: string; color: string; dot: string }> = {
  HAPPY: { label: 'Content', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  BORED: { label: 'Bored', color: 'bg-gray-100 text-gray-600 border-gray-200', dot: 'bg-gray-400' },
  MISSED_YOU: { label: 'Missed You', color: 'bg-brand/10 text-brand border-brand/30', dot: 'bg-brand' },
  ANNOYED: { label: 'Annoyed', color: 'bg-rose-100 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  SAD: { label: 'Sad', color: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' },
}

export default function Wardie() {
  const { mood, bubble, visible } = useMood()
  const prevMood = useRef(mood)
  const [flip, setFlip] = useState(0)

  // Detect mood change → trigger 3D flip + bounce
  useEffect(() => {
    if (prevMood.current !== mood) {
      prevMood.current = mood
      setFlip(f => f + 1)
    }
  }, [mood])

  const badge = MOOD_BADGE[mood]

  // Mood-based SVG style overrides
  const isMuted = mood === 'BORED' || mood === 'SAD'
  const isAnnoyed = mood === 'ANNOYED'
  const isMissedYou = mood === 'MISSED_YOU'

  const bodyFill = isAnnoyed ? '#dc2626' : isMuted ? '#9ca3af' : '#6b7280'
  const bodyStroke = isAnnoyed ? '#b91c1c' : isMuted ? '#6b7280' : '#374151'
  const headFill = isAnnoyed ? '#dc2626' : isMuted ? '#9ca3af' : '#6b7280'
  const headStroke = isAnnoyed ? '#b91c1c' : isMuted ? '#6b7280' : '#374151'
  const browColor = isAnnoyed ? '#7f1d1d' : '#111827'
  const beakFill = isAnnoyed ? '#f97316' : '#f59e0b'
  // Idle bob animation varies by mood
  const bobY = mood === 'MISSED_YOU' ? [0, -16, 0] : mood === 'BORED' ? [0, -4, 0] : [0, -12, 0]
  const bobDuration = mood === 'MISSED_YOU' ? 2.5 : mood === 'BORED' ? 8 : 5

  return (
    <div className="fixed left-4 bottom-4 z-[60] pointer-events-none">
      {/* Mood badge above speech bubble */}
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          className={`absolute -top-8 right-1/2 translate-x-1/2 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-soft whitespace-nowrap z-[62] ${badge.color}`}
        >
          {badge.label}
        </motion.div>
      )}

      {/* 3D face container: perspective + rotateY on mood change */}
      <motion.div
        className="relative w-24 h-24 drop-shadow-lg filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.12)]"
        style={{ perspective: '1000px' }}
        animate={{
          y: bobY,
          rotate: flip % 2 === 1 ? 5 : 0,
        }}
        transition={{
          duration: bobDuration,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Face layer with 3D flip on mood change */}
        <motion.div
          className="w-full h-full"
          animate={{
            rotateY: flip % 2 === 1 ? 180 : 0,
          }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 22,
          }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Body */}
            <ellipse
              cx="64" cy="76" rx="22" ry="18"
              fill={bodyFill} stroke={bodyStroke} strokeWidth="2"
            />
            {/* Wing (wing-wave when bored) */}
            <path
              d="M 50 72 Q 44 84 58 90"
              fill="none" stroke="#4b5563" strokeWidth="3" strokeLinecap="round"
              style={{
                animation: mood === 'BORED' ? 'wingWave 2s ease-in-out infinite' : 'none',
                transformOrigin: '50 72',
              }}
            />
            {/* Head */}
            <circle
              cx="72" cy="52" r="13"
              fill={headFill} stroke={headStroke} strokeWidth="2"
            />
            {/* Eyebrows: mood-based */}
            {isAnnoyed ? (
              <>
                <path d="M 62 44 Q 70 40 78 46" stroke={browColor} strokeWidth="3" />
                <path d="M 82 46 Q 76 42 70 46" stroke={browColor} strokeWidth="3" />
              </>
            ) : mood === 'SAD' ? (
              <>
                <path d="M 62 48 Q 70 52 78 48" stroke={browColor} strokeWidth="2.5" />
                <path d="M 82 48 Q 76 52 70 48" stroke={browColor} strokeWidth="2.5" />
              </>
            ) : (
              <>
                <path d="M 62 45 Q 70 42 78 48" stroke={browColor} strokeWidth="2.5" />
                <path d="M 82 48 Q 76 44 70 47" stroke={browColor} strokeWidth="2.5" />
              </>
            )}
            {/* Eyes: mood-based */}
            {isMissedYou ? (
              <>
                {/* Wide excited eyes */}
                <circle cx="66" cy="50" r="3" fill="#ffffff" />
                <circle cx="67" cy="50" r="1.4" fill="#111827" />
                <circle cx="78" cy="50" r="3" fill="#ffffff" />
                <circle cx="79" cy="50" r="1.4" fill="#111827" />
                {/* Sparkles */}
                <motion.div
                  className="absolute"
                  style={{
                    left: '44%', top: '28%', width: '6px', height: '6px',
                    background: '#fbbf24', borderRadius: '50%', boxShadow: '0 0 6px #fbbf24',
                  }}
                  animate={{ scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              </>
            ) : isMuted ? (
              <>
                {/* Droopy/sad eyes */}
                <ellipse cx="66" cy="52" rx="3" ry="1.5" fill="#ffffff" />
                <circle cx="66.5" cy="52" r="1" fill="#111827" />
                <ellipse cx="78" cy="52" rx="3" ry="1.5" fill="#ffffff" />
                <circle cx="78.5" cy="52" r="1" fill="#111827" />
              </>
            ) : (
              <>
                {/* Normal side-eye */}
                <circle cx="75" cy="50" r="3.5" fill="#ffffff" />
                <circle cx="76.5" cy="50" r="1.4" fill="#111827" />
              </>
            )}
            {/* Beak */}
            <path d="M 82 56 L 94 60 L 82 64 Z" fill={beakFill} />
            {/* Municipal cap */}
            <rect x="61" y="39" width="24" height="9" fill="#111827" rx="2" />
            <rect x="58" y="48" width="30" height="5" fill="#111827" />
            <circle cx="73" cy="43.5" r="2" fill={beakFill} />
            {/* Clipboard */}
            <rect x="74" y="74" width="18" height="26" fill="#f3f4f6" stroke="#9ca3af" strokeWidth="2" />
            <rect x="74" y="74" width="18" height="4" fill="#d1d5db" />
            <path d="M 78 82 Q 84 82 84 88 M 84 88 Q 84 96 90 96" stroke="#9ca3af" strokeWidth="2" />
          </svg>
        </motion.div>
      </motion.div>

      {/* Speech bubble */}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className={`absolute right-12 top-1/2 -translate-y-1/2 max-w-[260px] rounded-2xl border-2 border-brand bg-white px-4 py-3 shadow-soft text-sm text-ink font-medium z-[61] ${isAnnoyed ? 'border-rose-500 text-rose-800' : ''}`}
          >
            {bubble}
            <div
              className="absolute left-[-8px] top-1/2 -translate-y-1/2 w-0 h-0"
              style={{
                borderTop: '6px solid transparent',
                borderBottom: '6px solid transparent',
                borderRight: '8px solid #0d9488',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes wingWave {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(12deg); }
        }
      `}</style>
    </div>
  )
}
