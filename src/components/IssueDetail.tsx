import { useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Clock, MapPin, ThumbsUp, ChevronRight } from 'lucide-react'
import { useIssues } from '../context/IssuesContext'
import type { Issue, Status } from '../types'
import { STATUS_LABEL, STATUS_ORDER, nextStatus, severityColor } from '../types'

function addHours(iso: string, hours: number): string {
  return new Date(Date.parse(iso) + hours * 3600000).toISOString()
}

function buildTimeline(issue: Issue) {
  const entries: { status: Status; at: string; note: string }[] = [
    { status: 'reported', at: issue.reportedAt, note: 'Issue reported by a resident' },
  ]
  const notes: Record<Status, string> = {
    reported: 'Issue reported by a resident',
    verified: 'City inspector verified the report',
    'in-progress': 'Maintenance crew dispatched to site',
    fixed: 'Resolved — thanks for reporting',
  }
  const targetIndex = STATUS_ORDER.indexOf(issue.status)
  let cursor = issue.reportedAt
  for (let i = 1; i <= Math.max(targetIndex, 0); i++) {
    cursor = addHours(cursor, i === 1 ? 9 : 33)
    entries.push({ status: STATUS_ORDER[i], at: cursor, note: notes[STATUS_ORDER[i]] })
  }
  return entries
}

const STATUS_TEXT_COLOR: Record<Status, string> = {
  reported: 'text-amber-700',
  verified: 'text-blue-700',
  'in-progress': 'text-indigo-700',
  fixed: 'text-emerald-700',
}

export function IssueDetail({ issue, onClose }: { issue: Issue; onClose: () => void }) {
  const { setStatus, hasUpvoted, upvote } = useIssues()
  const voted = hasUpvoted(issue.id)
  const timeline = useMemo(() => buildTimeline(issue), [issue])
  const current = STATUS_LABEL[issue.status]
  const canAdvance = issue.status !== 'fixed'

  const advance = useCallback(() => {
    if (!canAdvance) return
    setStatus(issue.id, nextStatus(issue.status))
  }, [issue.status, issue.id, setStatus, canAdvance])

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <AnimatePresence>
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl border border-gray-100 shadow-soft-lg p-6 sm:p-8 max-h-[90vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-ink">{issue.title}</h2>
            <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-ink transition">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className={`status-badge px-3 py-1 text-sm ${current.className}`}>
              {current.emoji} {current.label}
            </span>
            <span className="text-xs font-bold px-2 py-1 rounded-full border" style={{ color: severityColor(issue.severity), borderColor: severityColor(issue.severity) + '40' }}>
              Severity {issue.severity}
            </span>
            <button
              onClick={e => { e.stopPropagation(); upvote(issue.id) }}
              disabled={voted}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 text-sm font-medium transition ${
                voted
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-amber-50'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" /> <span className="font-bold">{issue.upvotes}</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-6">
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-ink uppercase tracking-wider">Details</h3>
              <p className="text-sm text-gray-600">{issue.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                <MapPin className="w-3.5 h-3.5" />
                <span>{issue.address}</span>
                <span className="mx-1 text-gray-300">•</span>
                <span>{new Date(issue.reportedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              {issue.photo && (
                <div className="mt-4">
                  <img src={issue.photo} alt="Report photo" className="rounded-xl border border-gray-200 shadow-sm" />
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-ink uppercase tracking-wider">Status timeline</h3>
              <div className="relative space-y-4">
                <div className="absolute left-3 top-4 bottom-0 w-0.5 bg-gray-200" />
                {timeline.map((entry, i) => {
                  const last = i === timeline.length - 1
                  const label = STATUS_LABEL[entry.status]
                  return (
                    <motion.div
                      key={entry.status}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 22, delay: i * 0.08 }}
                      className="relative pl-10"
                    >
                      <div className="absolute left-1 top-2.5 w-3 h-3 rounded-full border-2" style={{
                        borderColor: last ? '#16a34a' : '#cbd5e1',
                        backgroundColor: last ? '#16a34a' : 'white',
                      }} />
                      <div className="text-xs font-semibold text-ink flex items-center gap-1">
                        <Clock className="w-3 h-3 mr-1 text-gray-500" />
                        {new Date(entry.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className={`text-xs font-bold uppercase tracking-wider ${STATUS_TEXT_COLOR[entry.status]}`}>
                        {label.emoji} {label.label}
                      </div>
                      <p className="text-sm text-gray-600">{entry.note}</p>
                    </motion.div>
                  )
                })}
              </div>
            </section>

            {canAdvance && (
              <section className="pt-4">
                <button
                  onClick={advance}
                  className="w-full rounded-xl border-2 border-dashed border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-brand hover:bg-brand/50 transition flex items-center justify-center gap-2 group"
                >
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  Mark as {nextStatus(issue.status).replace(/^\w/, c => c.toUpperCase())}
                </button>
              </section>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
