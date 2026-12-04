import { motion } from 'framer-motion'
import { CircleAlert, Lightbulb, Trash2, SprayCan, Signpost, ThumbsUp } from 'lucide-react'
import { useIssues } from '../context/IssuesContext'
import type { Issue } from '../types'
import { STATUS_LABEL, TYPE_LABELS } from '../types'

const TYPE_ICONS: Record<Issue['type'], React.ElementType> = {
  pothole: CircleAlert,
  streetlight: Lightbulb,
  bin: Trash2,
  graffiti: SprayCan,
  sinkhole: CircleAlert,
  sign: Signpost,
}

export function IssueCard({ issue, onSelect }: { issue: Issue; onSelect: () => void }) {
  const { hasUpvoted, upvote } = useIssues()
  const C = TYPE_ICONS[issue.type]
  const { emoji, label, className: statusClass } = STATUS_LABEL[issue.status]
  const { emoji: typeEmoji } = TYPE_LABELS[issue.type]
  const voted = hasUpvoted(issue.id)

  return (
    <motion.div
      whileHover={{ y: -6, rotate: -1 }}
      whileTap={{ scale: 0.98 }}
      className="rounded-2xl bg-white border border-gray-100 shadow-soft p-4 flex items-start gap-3 cursor-pointer group"
      onClick={onSelect}
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
        <C className="w-5 h-5 text-brand" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            {typeEmoji} {TYPE_LABELS[issue.type].label}
          </span>
          <span className={`status-badge px-2.5 py-0.5 ${statusClass}`}>
            {emoji} {label}
          </span>
        </div>
        <h3 className="font-semibold text-ink leading-tight group-hover:text-brand transition-colors">
          {issue.title}
        </h3>
        <p className="text-sm text-gray-600 line-clamp-2 mt-0.5">{issue.address}</p>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold" style={{ color: '#dc2626' }}>
              ↑ {issue.severity}
            </span>
            <span className="text-xs text-gray-500">severity</span>
          </div>
          <button
            onClick={e => {
              e.stopPropagation()
              upvote(issue.id)
            }}
            disabled={voted}
            aria-label={voted ? 'You upvoted this issue' : 'Upvote this issue'}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              voted
                ? 'bg-amber-50 border-amber-200 text-amber-700'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Me Too</span>
            <span className="font-bold">{issue.upvotes}</span>
            <span className="text-xs opacity-60">👍</span>
          </button>
        </div>
      </div>
    </motion.div>
  )
}
