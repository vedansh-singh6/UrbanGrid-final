import React, { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { X, LocateIcon, MapPin, Camera } from 'lucide-react'
import { useIssues } from '../context/IssuesContext'
import { TYPE_LABELS, type Issue, type IssueType } from '../types'
import { useMascot } from '../context/MoodContext'

function MapPicker({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()

  // Invalidate size once the mini-map mounts inside the modal
  React.useEffect(() => {
    map.invalidateSize({ pan: false })
  }, [map])

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={16}
      style={{ height: '220px', width: '100%', borderRadius: '12px', border: '1px solid #e5e7eb' }}
      scrollWheelZoom={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />
      <Marker position={[lat, lng]}>
        <Popup>
          <div className="text-sm font-semibold text-ink">Pin dropped here</div>
        </Popup>
      </Marker>
    </MapContainer>
  )
}

export function ReportModal({ onClose }: { onClose: () => void }) {
  const { addIssue } = useIssues()
  const { say } = useMascot()
  const [type, setType] = useState<IssueType>('pothole')
  const [severity, setSeverity] = useState(3)
  const [lat, setLat] = useState(40.7128)
  const [lng, setLng] = useState(-74.006)
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [locateMode, setLocateMode] = useState<'current' | 'map'>('current')

  const handleUseMyLocation = useCallback(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLat(pos.coords.latitude)
        setLng(pos.coords.longitude)
      },
      () => {
        // Silently fail — user can pick on map instead
      },
      { enableHighAccuracy: true },
    )
  }, [])

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null
    if (!f || !f.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => setPhoto(reader.result as string)
    reader.readAsDataURL(f)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    say('click')
    const next: Issue = {
      id: `iss_${Date.now()}`,
      title: `${TYPE_LABELS[type].label} report`,
      type,
      location: { lat, lng },
      address: 'Location picked on the map',
      severity: severity as 1 | 2 | 3 | 4 | 5,
      status: 'reported',
      upvotes: 0,
      reportedAt: new Date().toISOString(),
      description,
      photo: photo ?? undefined,
    }
    addIssue(next)
    onClose()
  }

  const severityLabels = ['Minor', 'Low', 'Moderate', 'High', 'Critical']

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <AnimatePresence>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          className="relative w-full max-w-lg max-h-[85vh] bg-white rounded-3xl border border-gray-100 shadow-soft-lg flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6 shrink-0">
            <h2 className="text-xl font-heading font-bold text-ink">Report an Issue</h2>
            <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-ink transition shrink-0">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-6 pb-6">
            <form onSubmit={handleSubmit} className="space-y-5">
            {/* Type chips */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                What needs fixing?
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(Object.entries(TYPE_LABELS) as [IssueType, (typeof TYPE_LABELS)[keyof typeof TYPE_LABELS]][]
                ).map(([t, info]) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`type-chip rounded-lg text-sm font-medium transition ${
                      type === t ? 'active' : ''
                    }`}
                  >
                    <span className="mr-1.5" style={{ fontSize: '1.1rem', lineHeight: 1 }}>
                      {info.emoji}
                    </span>
                    {info.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Severity slider */}
            <div>
              <div className="flex justify-between mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <span>Severity</span>
                <span className={`font-bold ${severityColor(severity)}`}>
                  {severity} — {severityLabels[severity - 1]}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={severity}
                onChange={e => setSeverity(Number(e.target.value))}
                className="w-full accent-brand h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Location */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Where is it?
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  className="flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  <LocateIcon className="w-4 h-4" /> Use My Location
                </button>
                <button
                  type="button"
                  onClick={() => setLocateMode('map')}
                  className="flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  <MapPin className="w-4 h-4" /> Pick on Map
                </button>
              </div>
              {locateMode === 'map' && (
                <div className="mt-4 rounded-xl overflow-hidden border border-gray-200">
                  <MapPicker lat={lat} lng={lng} />
                </div>
              )}
            </div>

            {/* Photo */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Photo (optional)
              </p>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer rounded-xl border-2 border-dashed border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-brand hover:text-brand">
                  <Camera className="w-4 h-4 mr-2" /> Upload photo
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
                </label>
                {photo && (
                  <div className="relative flex-shrink-0">
                    <img src={photo} alt="Preview" className="w-20 h-20 rounded-xl object-cover border border-gray-200" />
                    <button
                      type="button"
                      onClick={() => {
                        setPhoto(null)
                      }}
                      className="absolute -right-1 -top-1 rounded-full bg-red-500 text-white p-1 hover:bg-red-600 transition"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Description
              </p>
              <textarea
                rows={4}
                value={description}
                onChange={e => {
                  setDescription(e.target.value)
                  say('typing')
                }}
                placeholder="Tell us more…"
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 focus:border-brand focus:ring-1 focus:ring-brand transition resize-none"
              />
            </div>

            <button
              type="submit"
              className="btn-primary w-full shrink-0"
            >
              Submit Report
            </button>
          </form>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function severityColor(severity: number): string {
  if (severity <= 1) return 'text-emerald-600'
  if (severity <= 3) return 'text-amber-600'
  return 'text-rose-600'
}
