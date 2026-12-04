import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type Era = '1999' | '2010' | '2077' | 'NOW'

const STORAGE_KEY = 'urbangrid:era'

interface EraContextValue {
  era: Era
  setEra: (era: Era) => void
  transitioning: boolean
  startTransition: (nextEra: Era) => Promise<void>
}

const EraContext = createContext<EraContextValue | null>(null)

export function useEra() {
  const ctx = useContext(EraContext)
  if (!ctx) throw new Error('useEra must be used within EraProvider')
  return ctx
}

export function EraProvider({ children }: { children: ReactNode }) {
  const [era, setEraState] = useState<Era>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw && (raw === '1999' || raw === '2010' || raw === '2077' || raw === 'NOW')) {
        return raw as Era
      }
    } catch {}
    return 'NOW'
  })

  const [transitioning, setTransitioning] = useState(false)

  // Apply era class to document.body
  useEffect(() => {
    // Remove all era classes first
    for (const e of ['1999', '2010', '2077', 'NOW'] as const) {
      document.body.classList.remove(`era-${e}`)
    }
    if (era !== 'NOW') {
      document.body.classList.add(`era-${era}`)
    }
  }, [era])

  const startTransition = useCallback(
    async (nextEra: Era) => {
      if (nextEra === era) return
      setTransitioning(true)
      // CRT flash / warp wipe duration
      await new Promise(resolve => setTimeout(resolve, 600))
      setEraState(nextEra)
      await new Promise(resolve => setTimeout(resolve, 200))
      setTransitioning(false)
    },
    [era],
  )

  const setEra = useCallback(
    (nextEra: Era) => {
      void startTransition(nextEra)
    },
    [startTransition],
  )

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, era) } catch {}
  }, [era])

  const value = useMemo(
    () => ({ era, setEra, transitioning, startTransition }),
    [era, setEra, transitioning, startTransition],
  )

  return <EraContext.Provider value={value}>{children}</EraContext.Provider>
}
