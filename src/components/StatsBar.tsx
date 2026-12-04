import { useState, useEffect, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { MapPin, CheckCircle2, Clock } from 'lucide-react'
import { useIssues } from '../context/IssuesContext'

const ICON_BG: Record<string, string> = {
  'text-brand': 'bg-brand/10',
  'text-emerald-600': 'bg-emerald/10',
  'text-amber-600': 'bg-amber/10',
}

/**
 * Count-up counter that animates the first time the stat scrolls into view.
 */
function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!isInView) return
    const duration = 900
    const startTime = performance.now()
    const step = (now: number) => {
      const elapsed = now - startTime
      const p = Math.min(elapsed / duration, 1)
      // ease out
      const ease = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.round(ease * to))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [isInView, to])

  return (
    <span ref={ref} className="text-2xl md:text-3xl font-extrabold text-ink font-poppins tracking-tight">
      {display}{suffix}
    </span>
  )
}

const cardVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
}

export function StatsBar() {
  const { issues, fixedCount, avgFixDays } = useIssues()
  const fixedPct = issues.length ? Math.round((fixedCount / issues.length) * 100) : 0

  const stats = [
    {
      Icon: MapPin,
      value: issues.length,
      suffix: '',
      label: 'Total reports',
      note: 'civic issues logged',
      color: 'text-brand',
    },
    {
      Icon: CheckCircle2,
      value: fixedPct,
      suffix: '%',
      label: 'Fixed',
      note: 'issues resolved',
      color: 'text-emerald-600',
    },
    {
      Icon: Clock,
      value: avgFixDays ?? 0,
      suffix: ' days',
      label: 'Avg fix time',
      note: 'reported → fixed',
      color: 'text-amber-600',
    },
  ]

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.6 }}
      className="grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      {stats.map(({ Icon: C, value, suffix, label, note, color }, i) => (
        <motion.div
          key={label}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.5, delay: i * 0.1 }}
          className="rounded-2xl bg-white border border-gray-100 p-5 shadow-soft flex items-center gap-4"
        >
          <div className={`rounded-lg p-3 ${ICON_BG[color]} ${color}`}>
            <C className="w-6 h-6" />
          </div>
          <div>
            <CountUp to={value} suffix={suffix} />
            <p className="text-xs font-semibold text-ink mt-1">{label}</p>
            <p className="text-xs text-gray-400">{note}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}
