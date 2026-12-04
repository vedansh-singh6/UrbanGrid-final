import { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react'
import type { Issue, Status } from '../types'
import seedIssues from '../data/seedIssues'
import { daysSince, urgency, pinColor } from '../types'

const ISSUES_KEY = 'urbangrid:issues'
const UPVOTES_KEY = 'urbangrid:upvotes'

interface IssuesContextValue {
  issues: Issue[]
  upvotedIds: string[]
  selectedIssue: Issue | null
  setSelectedIssue: (issue: Issue | null) => void
  hasUpvoted: (id: string) => boolean
  upvote: (id: string) => void
  addIssue: (issue: Omit<Issue, 'id' | 'reportedAt' | 'upvotes' | 'status'>) => void
  setStatus: (id: string, status: Status) => void
  removeIssue: (id: string) => void
  urgency: (issue: Issue) => number
  daysOpen: (issue: Issue) => number
  pinColor: (issue: Issue) => string
  fixedCount: number
  avgFixDays: number | null
}

const IssuesContext = createContext<IssuesContextValue | null>(null)

export function useIssues() {
  const ctx = useContext(IssuesContext)
  if (!ctx) throw new Error('useIssues must be used within IssuesProvider')
  return ctx
}

export function IssuesProvider({ children }: { children: React.ReactNode }) {
  const [issues, setIssues] = useState<Issue[]>(() => {
    try {
      const stored = localStorage.getItem(ISSUES_KEY)
      if (stored) return JSON.parse(stored)
    } catch {}
    // Seed fresh data and persist it
    localStorage.setItem(ISSUES_KEY, JSON.stringify(seedIssues))
    return seedIssues
  })

  const [upvotedIds, setUpvotedIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(UPVOTES_KEY)
      return stored ? JSON.parse(stored) : []
    } catch { return [] }
  })

  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)

  useEffect(() => {
    try { localStorage.setItem(ISSUES_KEY, JSON.stringify(issues)) } catch {}
  }, [issues])

  useEffect(() => {
    try { localStorage.setItem(UPVOTES_KEY, JSON.stringify(upvotedIds)) } catch {}
  }, [upvotedIds])

  const fixedCount = useMemo(() => issues.filter(i => i.status === 'fixed').length, [issues])

  const avgFixDays = useMemo(() => {
    const fixed = issues.filter(i => i.status === 'fixed' && i.resolvedAt)
    if (!fixed.length) return null
    const sum = fixed.reduce((acc, i) => acc + daysSince(i.reportedAt) - daysSince(i.resolvedAt!), 0)
    return Math.round((sum / fixed.length) * 10) / 10
  }, [issues])

  const upvote = useCallback((id: string) => {
    if (upvotedIds.includes(id)) return
    setUpvotedIds(prev => [...prev, id])
    setIssues(cur => cur.map(i => (i.id === id ? { ...i, upvotes: i.upvotes + 1 } : i)))
  }, [upvotedIds])

  const addIssue = useCallback(
    (issue: Omit<Issue, 'id' | 'reportedAt' | 'upvotes' | 'status'>) => {
      const newIssue: Issue = {
        ...issue,
        id: `iss_${Date.now()}`,
        reportedAt: new Date().toISOString(),
        upvotes: 0,
        status: 'reported',
      }
      setIssues(cur => [newIssue, ...cur])
    },
    [],
  )

  const setStatus = useCallback((id: string, status: Status) => {
    setIssues(cur =>
      cur.map(i => {
        if (i.id !== id) return i
        const updated: Issue = { ...i, status }
        if (status === 'fixed' && !i.resolvedAt) updated.resolvedAt = new Date().toISOString()
        return updated
      }),
    )
  }, [])

  const removeIssue = useCallback((id: string) => {
    setIssues(cur => cur.filter(i => i.id !== id))
  }, [])

  const value = useMemo(
    () => ({
      issues,
      upvotedIds,
      selectedIssue,
      setSelectedIssue,
      hasUpvoted: (id: string) => upvotedIds.includes(id),
      upvote,
      addIssue,
      setStatus,
      removeIssue,
      urgency,
      daysOpen: (issue: Issue) => daysSince(issue.reportedAt),
      pinColor,
      fixedCount,
      avgFixDays,
    }),
    [issues, upvotedIds, selectedIssue, upvote, addIssue, setStatus, removeIssue, fixedCount, avgFixDays],
  )

  return <IssuesContext.Provider value={value}>{children}</IssuesContext.Provider>
}
