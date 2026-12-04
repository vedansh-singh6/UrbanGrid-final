import { useCallback } from 'react'
import { Clock, RotateCcw } from 'lucide-react'
import { useEra, type Era } from '../../context/EraContext'

const ERA_OPTIONS: { id: Era; label: string; color: string }[] = [
  { id: '1999', label: '1999', color: 'bg-gray-200 text-gray-700 border-gray-400' },
  { id: '2010', label: '2010', color: 'bg-indigo-100 text-indigo-800 border-indigo-300' },
  { id: '2077', label: '2077', color: 'bg-cyan-900/30 text-cyan-300 border-cyan-500/50' },
  { id: 'NOW', label: 'NOW', color: 'bg-brand/10 text-brand border-brand/30' },
]

export function TimeMachineDial() {
  const { era, setEra, transitioning } = useEra()

  const handleEra = useCallback(
    (next: Era) => {
      if (next !== era) setEra(next)
    },
    [era, setEra],
  )

  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider hidden sm:block">
        Era
      </span>
      <div
        className="relative flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-1 py-0.5 shadow-soft transition-colors"
      >
        {ERA_OPTIONS.map((e) => (
          <button
            key={e.id}
            onClick={() => handleEra(e.id)}
            aria-pressed={e.id === era}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              e.id === era
                ? e.color
                : 'bg-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
            }`}
            disabled={transitioning}
          >
            {e.id === '2077' && !transitioning && (
              <RotateCcw className="w-3 h-3 mr-1 animate-spin" />
            )}
            {e.label}
          </button>
        ))}
      </div>
      {transitioning && (
        <span className="text-[10px] text-brand font-semibold animate-pulse">
          Warping…
        </span>
      )}
      <Clock className="w-3 h-3 text-gray-400" />
    </div>
  )
}
