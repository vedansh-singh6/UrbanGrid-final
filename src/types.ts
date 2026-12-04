export type IssueType = 'pothole' | 'streetlight' | 'bin' | 'graffiti' | 'sinkhole' | 'sign'
export type Status = 'reported' | 'verified' | 'in-progress' | 'fixed'

export interface IssueLocation {
  lat: number
  lng: number
}

export interface TimelineEntry {
  status: Status
  at: string
  note: string
}

export interface Issue {
  id: string
  title: string
  type: IssueType
  location: IssueLocation
  address: string
  severity: 1 | 2 | 3 | 4 | 5
  status: Status
  upvotes: number
  reportedAt: string
  resolvedAt?: string
  description: string
  photo?: string
  timeline?: TimelineEntry[]
}

export const STATUS_ORDER: Status[] = ['reported', 'verified', 'in-progress', 'fixed']

export const STATUS_LABEL: Record<Status, { label: string; emoji: string; className: string }> = {
  reported: { label: 'Reported', emoji: '🟡', className: 'border-amber-200 bg-amber-50 text-amber-700' },
  verified: { label: 'Verified', emoji: '🔍', className: 'border-blue-200 bg-blue-50 text-blue-700' },
  'in-progress': { label: 'In Progress', emoji: '🛠️', className: 'border-indigo-200 bg-indigo-50 text-indigo-700' },
  fixed: { label: 'Fixed', emoji: '✅', className: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
}

export const TYPE_LABELS: Record<IssueType, { label: string; emoji: string; color: string }> = {
  pothole: { label: 'Pothole', emoji: '🕳️', color: '#b45309' },
  streetlight: { label: 'Streetlight', emoji: '💡', color: '#1e3a8a' },
  bin: { label: 'Overflowing Bin', emoji: '🗑️', color: '#7c3aed' },
  graffiti: { label: 'Graffiti', emoji: '🎨', color: '#be185d' },
  sinkhole: { label: 'Sinkhole', emoji: '⚠️', color: '#dc2626' },
  sign: { label: 'Damaged Sign', emoji: '🪧', color: '#0d9488' },
}

export const TYPE_ICON_COLORS: Record<IssueType, string> = {
  pothole: '#b45309',
  streetlight: '#1e3a8a',
  bin: '#7c3aed',
  graffiti: '#be185d',
  sinkhole: '#dc2626',
  sign: '#0d9488',
}

export function daysSince(iso: string): number {
  return Math.max(1, Math.floor((Date.now() - Date.parse(iso)) / 86400000))
}

export function urgency(issue: Issue): number {
  return issue.severity * issue.upvotes * daysSince(issue.reportedAt)
}

export function pinColor(issue: Issue): string {
  const u = urgency(issue)
  if (u <= 20) return '#16a34a' // green
  if (u <= 60) return '#f59e0b' // amber
  return '#dc2626' // red
}

export function nextStatus(status: Status): Status {
  const i = STATUS_ORDER.indexOf(status)
  return STATUS_ORDER[Math.min(i + 1, STATUS_ORDER.length - 1)]
}

export function severityColor(severity: number): string {
  if (severity <= 1) return '#16a34a'
  if (severity <= 3) return '#f59e0b'
  return '#dc2626'
}
