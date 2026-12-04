import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Flame } from 'lucide-react'
import { useIssues } from '../context/IssuesContext'
import { urgency, pinColor } from '../types'

export function HotList({ onSelect }: { onSelect: (id: string) => void }) {
  const { issues } = useIssues()

  const top = useMemo(
    () =>
      [...issues]
        .filter(i => i.status !== 'fixed')
        .sort((a, b) => urgency(b) - urgency(a))
        .slice(0, 5),
    [issues],
  )

  return (
    <section className="rounded-2xl bg-white border border-gray-100 shadow-soft p-5">
      <div className="flex items-center gap-2 mb-4">
        <Flame className="w-5 h-5 text-amber-500" />
        <h3 className="font-semibold text-ink">Hot List — Top 5</h3>
        <span className="ml-auto text-xs text-gray-400">ranked by urgency</span>
      </div>
      <div className="space-y-3">
        {top.map((issue, i) => {
          const color = pinColor(issue)
          const dotColor =
            color === '#16a34a'
              ? 'bg-emerald-400'
              : color === '#f59e0b'
                ? 'bg-amber-400'
                : 'bg-rose-400'
          return (
            <motion.div
              key={issue.id}
              whileHover={{ x: -4 }}
              className="rounded-xl border border-gray-100 bg-gray-50/50 p-3 flex items-center gap-3 cursor-pointer group"
              onClick={() => onSelect(issue.id)}
            >
              <span className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-ink">
                #{i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink truncate">{issue.title}</p>
                <p className="text-xs text-gray-500 truncate">{issue.address}</p>
              </div>
              <div className={`w-2 h-2 rounded-full ${dotColor}`} />
              <span className="text-xs font-bold text-gray-400">severity {issue.severity}</span>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
