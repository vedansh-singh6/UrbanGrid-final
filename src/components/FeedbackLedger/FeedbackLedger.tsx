import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { useMood } from '../../context/MoodContext'
import { FEEDBACK_RAW } from '../../data/feedbackData'
import { decodeFeedbackRecord, type FeedbackRecord } from '../../utils/decode'
import { say } from '../../utils/speechEngine'

const FALLBACK_AVATAR =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%23e5e7eb" rx="20"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Figtree, sans-serif" font-size="11" fill="%239ca3af">?</text></svg>'

function averageRating(records: FeedbackRecord[]): number {
  if (!records.length) return 0
  const sum = records.reduce((acc, r) => acc + r.rating, 0)
  return Math.round((sum / records.length) * 10) / 10
}

function wardieReactionForRating(rating: number): string | null {
  if (rating <= 2) return "A two-star. Someone's brave today."
  if (rating >= 5) return 'Finally, a witness.'
  return null
}

/** Animated average rating bar (0-5). */
function AvgRatingBar({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true })
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (!isInView) return
    setWidth((value / 5) * 100)
  }, [isInView, value])

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        Average rating
      </span>
      <div ref={ref} className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-brand rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${isInView ? width : 0}%` }}
        />
      </div>
      <span className="text-sm font-bold text-ink">{value.toFixed(1)} / 5</span>
    </div>
  )
}

/** Star rating row (5 stars, animated on viewport entry). */
function StarRating({ rating, animate }: { rating: number; animate: boolean }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        let fill = 100
        if (n > rating) fill = 0
        else if (n > Math.floor(rating)) fill = (rating - Math.floor(rating)) * 100
        return (
          <motion.svg
            key={n}
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={animate ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            <polygon
              points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
              style={{
                clipPath: `polygon(0 0, ${fill}% 0, ${fill}% 100%, 0 100%)`,
                transformOrigin: 'center',
              }}
              fill="#fbbf24"
              stroke="none"
            />
          </motion.svg>
        )
      })}
    </div>
  )
}

/** Individual feedback card with its own viewport reaction tracking. */
function FeedbackCard({ record }: { record: FeedbackRecord }) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true })
  const [hasReacted, setHasReacted] = useState(false)

  useEffect(() => {
    if (!isInView) return
    const reaction = wardieReactionForRating(record.rating)
    if (reaction && !hasReacted) {
      setHasReacted(true)
      say(reaction, { mood: 'SAD' })
    }
  }, [isInView, record.rating, record.id, hasReacted, say])

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className="rounded-xl border border-gray-200 bg-white p-4 flex flex-col md:flex-row gap-4"
    >
      <div className="flex-shrink-0 w-12 h-12 rounded-full overflow-hidden border border-gray-200">
        <img
          src={record.photoUrl || FALLBACK_AVATAR}
          alt={`Reviewer ${record.roman} photo`}
          className="w-full h-full object-cover"
          onError={e => {
            ;(e.target as HTMLImageElement).src = FALLBACK_AVATAR
          }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-ink">Reviewer {record.roman}</span>
            <span className="text-xs text-gray-400">{record.date}</span>
          </div>
        </div>
        <StarRating rating={record.rating} animate={true} />
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">{record.comment}</p>
        {wardieReactionForRating(record.rating) && !hasReacted && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-[10px] font-semibold text-brand italic"
          >
            Wardie: {wardieReactionForRating(record.rating)}
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

export function FeedbackLedger() {
  const { setBaselineMood } = useMood()
  const [records, setRecords] = useState<FeedbackRecord[]>([])
  const [avg, setAvg] = useState(0)

  // Decode all records once
  useEffect(() => {
    const decoded = FEEDBACK_RAW.map((raw, i) => decodeFeedbackRecord(raw, i)).filter(
      (r): r is FeedbackRecord => r !== null,
    )
    // Sort newest first
    decoded.sort((a, b) => b.timestamp - a.timestamp)
    setRecords(decoded)
    setAvg(averageRating(decoded))

    // Baseline mood from average rating (doesn't override higher-priority moods)
    const av = averageRating(decoded)
    setBaselineMood(av >= 4 ? 'HAPPY' : av < 3 ? 'SAD' : 'HAPPY')
  }, [setBaselineMood])

  return (
    <section className="rounded-2xl bg-white border border-gray-100 shadow-soft p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold">
            ⭐
          </div>
          <h3 className="font-heading text-lg font-bold text-ink">Feedback Ledger</h3>
        </div>
        <AvgRatingBar value={avg} />
      </div>

      <div className="space-y-4">
        {records.map((record) => (
          <FeedbackCard key={record.id} record={record} />
        ))}
      </div>
    </section>
  )
}
