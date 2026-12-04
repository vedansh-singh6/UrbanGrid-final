import React, { useRef, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Search, LayoutDashboard, Mic } from 'lucide-react'
import { RunawayButton } from './components/RunawayButton'
import { StatsBar } from './components/StatsBar'
import { MapView } from './components/MapView'
import { IssueCard } from './components/IssueCard'
import { HotList } from './components/HotList'
import { ReportModal } from './components/ReportModal'
import Wardie from './components/Mascot'
import { InterviewGame } from './components/InterviewGame/InterviewGame'
import { TimeMachineDial } from './components/TimeMachineDial/TimeMachineDial'
import { FeedbackLedger } from './components/FeedbackLedger/FeedbackLedger'
import { useIssues } from './context/IssuesContext'
import { useEra } from './context/EraContext'
import { IssueDetail } from './components/IssueDetail'

function BottomSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <motion.div
        initial={{ y: '100%' }}
        animate={open ? '0%' : '100%'}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={`fixed left-0 right-0 bottom-0 top-auto h-[85vh] max-h-[700px] rounded-t-3xl bg-white border-t border-gray-200 shadow-2xl z-50 lg:hidden flex flex-col`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-heading text-lg font-semibold text-ink">Reported Issues</h3>
          <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 transition">
            <span className="relative top-[1px]">✕</span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-6">{children}</div>
      </motion.div>
    </>
  )
}

export default function App() {
  const { issues, selectedIssue, setSelectedIssue } = useIssues()
  const { era, transitioning } = useEra()
  const heroRef = useRef<HTMLDivElement>(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [interviewOpen, setInterviewOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [sheetOpen, setSheetOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return issues.filter(
      i =>
        i.title.toLowerCase().includes(q) ||
        i.address.toLowerCase().includes(q) ||
        i.type.includes(q),
    )
  }, [issues, search])

  const typeCounts = useMemo(
    () =>
      ['pothole', 'streetlight', 'bin'].reduce(
        (acc, t) => ({ ...acc, [t]: issues.filter(i => i.type === t).length }),
        {} as Record<string, number>,
      ),
    [issues],
  )

  return (
    <div className="min-h-screen bg-paper">
      {era === '2077' && <div className="scanlines" />}
      {transitioning && (
        <div className="era-warp">WARPING…</div>
      )}
      {/* Hero header */}
      <header ref={heroRef} className="px-6 pt-12 pb-10 relative overflow-hidden">
        {/* Floating glassy cards */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          {[0, 1, 2].map((i, idx) => (
            <motion.div
              key={i}
              className="glass rounded-3xl p-5 flex items-center gap-4"
              style={{
                left: idx === 0 ? '8%' : idx === 1 ? '60%' : '45%',
                top: idx === 0 ? '22%' : idx === 1 ? '12%' : '38%',
              }}
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: idx * 1.2,
              }}
            >
              <div className="rounded-xl p-3 bg-white/80 border border-white/60">
                {idx === 0 && <MapPin className="w-5 h-5 text-brand" />}
                {idx === 1 && <Search className="w-5 h-5 text-brand" />}
                {idx === 2 && <LayoutDashboard className="w-5 h-5 text-brand" />}
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">
                  {idx === 0 ? 'Potholes logged' : idx === 1 ? 'Searches today' : 'Active issues'}
                </p>
                <p className="font-semibold text-ink">{idx === 0 ? typeCounts.pothole : idx === 1 ? 42 : issues.length}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-600 shadow-sm">
              <LayoutDashboard className="w-3.5 h-3.5 text-brand" />
              Live · Civic Issue Reporting
            </div>
            <TimeMachineDial />
          </div>
          <h1 className="font-heading text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-brand via-teal-400 to-emerald-500 mb-4 text-balance">
            UrbanGrid
          </h1>
          <p className="text-gray-600 text-lg md:text-xl max-w-xl mb-8 font-sans">
            Report potholes, broken streetlights and overflowing bins. Help the city fix
            what's broken — one report at a time.
          </p>
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search issues or addresses…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 pl-10 py-2.5 text-sm text-gray-700 focus:border-brand focus:ring-1 focus:ring-brand transition"
              />
            </div>
            <RunawayButton onReport={() => setReportOpen(true)} />
            <button
              onClick={() => setInterviewOpen(true)}
              className="btn-outline hidden md:flex items-center gap-2 px-4 py-2.5 text-sm"
            >
              <Mic className="w-4 h-4" /> Watch Wardie's Interview 🎤
            </button>
          </div>
          <button
            onClick={() => setSheetOpen(true)}
            className="lg:hidden mt-6 btn-outline flex items-center gap-2 px-4 py-2 text-sm"
          >
            <MapPin className="w-4 h-4 text-brand" /> View issues on mobile
          </button>
        </div>
      </header>

      {/* Stats bar: animated counters on first view */}
      <StatsBar />

      <div className="max-w-7xl mx-auto px-6 pb-24">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Map panel */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-gray-200 bg-white shadow-soft overflow-hidden">
              <MapView onIssueSelect={id => {
                const issue = issues.find(i => i.id === id)
                if (issue) setSelectedIssue(issue)
              }} />
            </div>
          </div>

          {/* Sidebar: issue grid + hot list */}
          <aside className="lg:col-span-5 space-y-6 hidden lg:block">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-lg font-bold text-ink flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand" /> Reported Issues
              </h2>
              <span className="text-xs font-semibold text-gray-400">{filtered.length} issues</span>
            </div>

            {/* Responsive issue grid */}
            <div
              className="issue-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {filtered.map(issue => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  onSelect={() => {
                    setSelectedIssue(issue)
                  }}
                />
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-10 text-center">
                  <p className="text-gray-500 font-sans">No issues match your search.</p>
                </div>
              )}
            </div>

            <HotList onSelect={id => {
              const issue = issues.find(i => i.id === id)
              if (issue) setSelectedIssue(issue)
            }} />
          </aside>
        </div>
      </div>

      <Wardie />

      <FeedbackLedger />

      {reportOpen && <ReportModal onClose={() => setReportOpen(false)} />}
      {interviewOpen && (
        <InterviewGame onClose={() => setInterviewOpen(false)} />
      )}
      {selectedIssue && (
        <IssueDetail issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
      )}

      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)}>
        <div className="issue-grid grid grid-cols-1 sm:grid-cols-2 gap-5 space-y-6">
          {filtered.map(issue => (
            <IssueCard key={issue.id} issue={issue} onSelect={() => setSelectedIssue(issue)} />
          ))}
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-8 text-center">
              <p className="text-gray-500 font-sans">No issues match your search.</p>
            </div>
          )}
        </div>
      </BottomSheet>
    </div>
  )
}
