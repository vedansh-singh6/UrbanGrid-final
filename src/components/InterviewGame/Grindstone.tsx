import { motion } from 'framer-motion'

interface Props {
  /** Patience 0-100. Affects visual intimidation. */
  patience: number
  /** Current taunt text to display */
  taunt?: string
}

/** Mgr. Grindstone — robotic clipboard-wielding middle-manager shark. */
export function Grindstone({ patience, taunt }: Props) {
  // Intimidation grows as patience drops
  const intimidation = Math.max(0, 100 - patience)
  const eyeGlow = intimidation > 60 ? '#ef4444' : intimidation > 30 ? '#f59e0b' : '#0d9488'
  const shake = intimidation > 60 ? 4 : intimidation > 30 ? 2 : 0

  return (
    <motion.div
      className="flex flex-col items-center gap-3"
      animate={{ x: shake > 0 ? Math.sin(Date.now() / 60) * shake : 0 }}
      transition={{ repeat: Infinity }}
    >
      {/* Helmet / visor */}
      <div className="relative w-20 h-16 flex items-center justify-center">
        <div
          className="w-full h-full rounded-t-xl bg-gray-800 border-2 border-gray-600 flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.4)]"
          style={{ boxShadow: `0 0 ${20 + intimidation}px ${eyeGlow}40` }}
        >
          {/* Visor eyes */}
          <div className="flex gap-2">
            <div
              className="w-4 h-2 rounded-t-lg bg-gray-900"
              style={{ background: eyeGlow, boxShadow: `0 0 8px ${eyeGlow}` }}
            />
            <div
              className="w-4 h-2 rounded-t-lg bg-gray-900"
              style={{ background: eyeGlow, boxShadow: `0 0 8px ${eyeGlow}` }}
            />
          </div>
          <div className="absolute bottom-0 w-full h-2 bg-gray-700" />
        </div>
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-6 h-2 rounded-full bg-gray-600" />
      </div>

      {/* Body */}
      <div className="w-24 h-20 rounded-b-xl bg-gray-700 border-2 border-gray-600 flex flex-col items-center justify-center relative shadow-lg">
        <div className="w-10 h-10 rounded-full bg-gray-600 border-2 border-gray-500 flex items-center justify-center mb-1 relative">
          {/* Shark fin */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-8 border-gray-800" />
          <div className="w-4 h-4 rounded-full bg-gray-800 flex items-center justify-center text-xs font-bold text-gray-200">
            M
          </div>
        </div>
        {/* Tie */}
        <div className="w-1 h-4 bg-gray-900" />
        <div className="w-3 h-1 bg-gray-900" />

        {/* Clipboard */}
        <div
          className="absolute bottom-2 right-2 w-12 h-14 bg-gray-200 border border-gray-400 rounded-sm shadow-inner flex flex-col items-center"
        >
          <div className="w-full h-1 bg-gray-400 mb-1" />
          <div className="w-8 h-0.5 bg-gray-500 mb-1" />
          <div className="w-6 h-0.5 bg-gray-500" />
        </div>
      </div>

      {taunt && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          className="rounded-lg bg-white/90 border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-soft drop-shadow-[0_0_10px_rgba(0,0,0,0.1)] whitespace-pre-line"
        >
          {taunt}
        </motion.div>
      )}
    </motion.div>
  )
}
