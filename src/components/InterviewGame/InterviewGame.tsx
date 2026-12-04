import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, Mic, Flame, Crown } from 'lucide-react'
import {
  INTERVIEW_QUESTIONS,
  type InterviewQuestion,
  type InterviewReply,
  type ReplyType,
} from '../../data/interviewQuestions'
import { Grindstone } from './Grindstone'

const STORAGE_KEY = 'urbangrid:interview'

const TIME_LIMITS = { easy: 15, normal: 10, hard: 7 }

const DIFFICULTY_OPTIONS = [
  { id: 'easy' as const, label: 'Easy (15s)' },
  { id: 'normal' as const, label: 'Normal (10s)' },
  { id: 'hard' as const, label: 'Hard (7s)' },
] as const

const REPLY_LABELS: Record<ReplyType, { label: string; color: string; bg: string }> = {
  witty: { label: 'Witty', color: 'text-brand', bg: 'bg-brand/10' },
  safe: { label: 'Safe', color: 'text-emerald-600', bg: 'bg-emerald/10' },
  cringe: { label: 'Cringe', color: 'text-rose-600', bg: 'bg-rose/10' },
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { wins: 0, losses: 0, employeeOfTheMonth: false }
}

function saveRecords(records: { wins: number; losses: number; employeeOfTheMonth: boolean }) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)) } catch {}
}

export function InterviewGame({ onClose }: { onClose: () => void }) {
  const records = loadRecords()
  const [recordsState, setRecordsState] = useState(records)
  const [employeeOfTheMonth, setEmployeeOfTheMonth] = useState(records.employeeOfTheMonth)

  const [gameState, setGameState] = useState<'start' | 'playing' | 'victory' | 'defeat'>('start')
  const [difficulty, setDifficulty] = useState<'easy' | 'normal' | 'hard'>('normal')
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [qIndex, setQIndex] = useState(0)
  const [wardieConfidence, setWardieConfidence] = useState(100)
  const [grindstonePatience, setGrindstonePatience] = useState(100)
  const [timeLeft, setTimeLeft] = useState(TIME_LIMITS.normal)
  const [taunt, setTaunt] = useState('')
  const [feedback, setFeedback] = useState<{ type: ReplyType; text: string } | null>(null)
  const [totalWitty, setTotalWitty] = useState(0)
  const consecutiveWitty = useRef(0)
  const [comboReady, setComboReady] = useState(false)
  const [counterUnlocked, setCounterUnlocked] = useState(false)
  const [counterUsed, setCounterUsed] = useState(false)

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const currentQuestion = questions[qIndex]
  const timeLimit = TIME_LIMITS[difficulty]

  const startGame = useCallback(() => {
    setQuestions(shuffle(INTERVIEW_QUESTIONS))
    setQIndex(0)
    setWardieConfidence(100)
    setGrindstonePatience(100)
    setTimeLeft(timeLimit)
    setTaunt('')
    setFeedback(null)
    setTotalWitty(0)
    consecutiveWitty.current = 0
    setComboReady(false)
    setCounterUnlocked(false)
    setCounterUsed(false)
    setGameState('playing')
  }, [timeLimit])

  useEffect(() => {
    startGame()
  }, [startGame])

  // Countdown timer
  useEffect(() => {
    if (gameState !== 'playing' || !currentQuestion) {
      if (timerRef.current) clearTimeout(timerRef.current)
      return
    }
    if (timeLeft <= 0) {
      handleTimeout()
      return
    }
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [gameState, timeLeft, currentQuestion])

  const advanceRound = useCallback(() => {
    setQIndex(i => {
      const next = i + 1
      if (next >= questions.length) {
        setGameState('defeat')
        setRecordsState((r: { wins: number; losses: number; employeeOfTheMonth: boolean }) => {
          const nr = { ...r, losses: r.losses + 1 }
          saveRecords(nr)
          return nr
        })
        return next
      }
      setTimeLeft(timeLimit)
      setTaunt('')
      setFeedback(null)
      return next
    })
  }, [questions.length, timeLimit])

  const handleTimeout = useCallback(() => {
    setWardieConfidence(c => Math.max(0, c - 15))
    setFeedback({ type: 'witty', text: 'Time ran out. Grindstone checked his watch.' })
    setTaunt("Punctuality is a corporate virtue. You lack it.")
    setTimeout(() => {
      setFeedback(null)
      setTaunt('')
      advanceRound()
    }, 2000)
  }, [advanceRound])

  const applyAnswer = useCallback((reply: InterviewReply) => {
    if (timerRef.current) clearTimeout(timerRef.current)

    let patienceDmg = reply.damage
    const isWitty = reply.type === 'witty'

    // Combo: next witty deals double damage
    if (isWitty && comboReady) {
      patienceDmg *= 2
      setComboReady(false)
      consecutiveWitty.current = 0
    }

    if (isWitty) {
      setTotalWitty(t => t + 1)
      consecutiveWitty.current += 1
      if (consecutiveWitty.current >= 3) setComboReady(true)
      if (consecutiveWitty.current >= 2) setCounterUnlocked(true)
    } else {
      consecutiveWitty.current = 0
    }

    setGrindstonePatience(p => Math.max(0, p - patienceDmg))
    setFeedback({ type: reply.type, text: `Grindstone: ${reply.text}` })
    setTaunt(currentQuestion?.grindstoneTaunt || '')

    setTimeout(() => {
      setFeedback(null)
      if (grindstonePatience - patienceDmg <= 0) {
        setGameState('victory')
        setRecordsState((r: { wins: number; losses: number; employeeOfTheMonth: boolean }) => {
          const nr = { ...r, wins: r.wins + 1, employeeOfTheMonth: true }
          setEmployeeOfTheMonth(true)
          saveRecords(nr)
          return nr
        })
      } else if (wardieConfidence <= 0) {
        setGameState('defeat')
        setRecordsState((r: { wins: number; losses: number; employeeOfTheMonth: boolean }) => {
          const nr = { ...r, losses: r.losses + 1 }
          saveRecords(nr)
          return nr
        })
      } else {
        advanceRound()
      }
    }, 2200)
  }, [
    comboReady,
    counterUnlocked,
    currentQuestion,
    grindstonePatience,
    wardieConfidence,
    advanceRound,
  ])

  const rematch = useCallback(() => {
    setGameState('start')
    startGame()
  }, [startGame])

  const replies = useMemo(() => {
    if (!currentQuestion) return []
    const base = shuffle([...currentQuestion.replies])
    const extra: InterviewReply[] = []
    if (counterUnlocked && !counterUsed && totalWitty >= 2) {
      extra.push({
        text: 'Counter-Question: why outsource potholes to a shark in a tie?',
        type: 'witty',
        damage: 35,
      })
    }
    return shuffle([...base, ...extra])
  }, [currentQuestion, counterUnlocked, counterUsed, totalWitty])

  const progress = useMemo(() => {
    if (!questions.length) return 0
    return Math.min(100, ((qIndex + 1) / questions.length) * 100)
  }, [qIndex, questions.length])

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <AnimatePresence>
        {gameState === 'start' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center h-full text-center p-6"
          >
            <div className="w-20 h-20 rounded-full bg-gray-900 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <Mic className="w-10 h-10 text-brand" />
            </div>
            <h1 className="font-heading text-3xl md:text-5xl font-bold text-ink mb-2">
              Hire or Fire
            </h1>
            <h2 className="text-xl font-semibold text-gray-600 mb-4">
              Wardie's Interview Showdown
            </h2>
            <p className="text-gray-500 max-w-md mx-auto mb-8">
              FixItCorp's Mgr. Grindstone is interviewing Wardie. Pick replies to wear down
              his patience before your confidence runs out.
            </p>

            <div className="flex gap-3 justify-center mb-8">
              {DIFFICULTY_OPTIONS.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setDifficulty(id)}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    difficulty === id
                      ? 'bg-brand text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={startGame}
              className="btn-primary w-full max-w-md px-8 py-3 text-base"
            >
              Begin Interview
            </button>
          </motion.div>
        )}

        {gameState === 'playing' && currentQuestion && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col h-full p-6 md:p-10"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Wardie Confidence
                </span>
                <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand transition-all duration-500"
                    style={{ width: `${wardieConfidence}%` }}
                  />
                </div>
                <span className="text-xs font-bold" style={{ color: wardieConfidence < 30 ? '#dc2626' : wardieConfidence < 60 ? '#f59e0b' : '#0d9488' }}>
                  {wardieConfidence}%
                </span>
              </div>
              <div className="flex flex-col gap-1 items-end">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Grindstone Patience
                </span>
                <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gray-800 transition-all duration-500"
                    style={{ width: `${grindstonePatience}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-gray-800">{grindstonePatience}%</span>
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <span className="font-heading text-xl font-bold text-ink">Round {qIndex + 1}</span>
                <span className="text-xs font-semibold text-gray-500">{progress.toFixed(0)}%</span>
              </div>

              <div className="relative h-10 w-10 flex items-center justify-center mb-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="50" cy="50" r="40"
                    className="text-gray-200"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                  />
                  <circle
                    cx="50" cy="50" r="40"
                    className="text-brand transition-all duration-1000 ease-linear"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    style={{
                      strokeDasharray: '251.2',
                      strokeDashoffset: (timeLeft / timeLimit) * 251.2,
                    }}
                  />
                </svg>
                <span className="absolute text-xs font-bold text-ink">{timeLeft}</span>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-soft mb-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-lg font-semibold text-ink leading-relaxed"
                >
                  {currentQuestion.question}
                </motion.div>
              </div>

              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-lg p-3 mb-4 text-sm font-medium ${
                    feedback.type === 'witty'
                      ? `${REPLY_LABELS.witty.bg} ${REPLY_LABELS.witty.color}`
                      : feedback.type === 'safe'
                        ? `${REPLY_LABELS.safe.bg} ${REPLY_LABELS.safe.color}`
                        : `${REPLY_LABELS.cringe.bg} ${REPLY_LABELS.cringe.color}`
                  }`}
                >
                  {feedback.text}
                </motion.div>
              )}

              <div className="grid gap-3">
                {replies.map((reply, i) => (
                  <button
                    key={i}
                    onClick={() => applyAnswer(reply)}
                    className={`w-full text-left rounded-xl border px-4 py-3.5 text-sm font-medium transition ${
                      REPLY_LABELS[reply.type].bg
                    } ${REPLY_LABELS[reply.type].color} border-gray-200 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${reply.type === 'witty' ? 'text-brand' : reply.type === 'safe' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {REPLY_LABELS[reply.type].label}
                        </span>
                        {comboReady && reply.type === 'witty' && (
                          <Flame className="w-3 h-3 text-amber-500 animate-pulse" aria-label="COMBO: double damage" />
                        )}
                        {reply.text.includes('Counter-Question') && (
                          <Crown className="w-3 h-3 text-amber-500" aria-label="Counter-Question" />
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-gray-400">-{reply.damage} Patience</span>
                    </div>
                    <p className="mt-1.5 text-gray-600">{reply.text}</p>
                  </button>
                ))}
              </div>
            </div>

            {taunt && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 flex items-start gap-2"
              >
                <Grindstone patience={grindstonePatience} taunt={taunt} />
              </motion.div>
            )}
          </motion.div>
        )}

        {gameState === 'victory' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center justify-center h-full text-center p-6"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              <Check className="w-8 h-8 text-emerald-600" />
            </div>
            <h1 className="font-heading text-3xl md:text-5xl font-bold text-ink mb-2">
              YOU'RE HIRED! 🎉
            </h1>
            <p className="text-gray-600 mb-6">
              Grindstone's patience ran out. Wardie wins the contract.
            </p>
            {employeeOfTheMonth && (
              <div className="mb-6 flex items-center justify-center gap-2 text-amber-600 font-semibold">
                <Crown className="w-5 h-5" />
                Employee of the Month badge unlocked on Wardie
              </div>
            )}
            <div className="flex gap-3 justify-center mb-6">
              <span className="text-xs font-semibold text-gray-400">Record:</span>
              <span className="text-sm font-bold">{recordsState.wins}W {recordsState.losses}L</span>
            </div>
            <div className="flex gap-3 w-full max-w-md">
              <button onClick={rematch} className="flex-1 btn-primary py-3">
                Rematch
              </button>
              <button onClick={onClose} className="flex-1 btn-outline py-3">
                Close
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'defeat' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center justify-center h-full text-center p-6"
          >
            <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(220,38,38,0.3)]">
              <X className="w-8 h-8 text-rose-600" />
            </div>
            <h1 className="font-heading text-3xl md:text-5xl font-bold text-ink mb-2">
              We'll get back to you…
            </h1>
            <p className="text-gray-600 mb-6">
              Wardie's confidence hit zero. Grindstone keeps the contract.
            </p>
            <div className="flex gap-3 justify-center mb-6">
              <span className="text-xs font-semibold text-gray-400">Record:</span>
              <span className="text-sm font-bold">{recordsState.wins}W {recordsState.losses}L</span>
            </div>
            <div className="flex gap-3 w-full max-w-md">
              <button onClick={rematch} className="flex-1 btn-primary py-3">
                Rematch
              </button>
              <button onClick={onClose} className="flex-1 btn-outline py-3">
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
