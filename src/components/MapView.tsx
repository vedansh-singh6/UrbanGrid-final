import L from 'leaflet'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { useEffect, useMemo } from 'react'
import { useIssues } from '../context/IssuesContext'
import { pinColor, type Issue } from '../types'
import { MAP_CENTER } from '../data/seedIssues'
import type { LeafletMouseEvent } from 'leaflet'

function FitBounds() {
  const map = useMap()
  const { issues } = useIssues()

  useEffect(() => {
    if (!issues.length || !map) return
    const group = L.featureGroup(
      issues.map(i => L.marker([i.location.lat, i.location.lng])),
    )
    map.fitBounds(group.getBounds().pad(0.2), { maxZoom: 15, animate: true })
  }, [issues, map])

  return null
}

function IssueMarker({ issue, onSelect }: { issue: Issue; onSelect: (issue: Issue) => void }) {
  const color = pinColor(issue)

  const icon = useMemo(
    () =>
      L.divIcon({
        className: 'custom-pin',
        iconSize: [26, 26],
        iconAnchor: [13, 26],
        popupAnchor: [0, -26],
        html: `
          <div style="position:relative;width:26px;height:26px;">
            <div class="pin-dot" style="position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:${color};border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);animation:pinDrop 0.75s cubic-bezier(0.175, 0.885, 0.32, 1.275) backwards;"></div>
            <div style="position:absolute;left:10px;top:23px;width:6px;height:6px;background:${color};transform:rotate(45deg);border:2px solid white;"></div>
          </div>`,
      }),
    [color],
  )

  return (
    <Marker
      position={[issue.location.lat, issue.location.lng]}
      icon={icon}
      eventHandlers={{
        click: (e: LeafletMouseEvent) => {
          e.originalEvent?.stopPropagation?.()
          onSelect(issue)
        },
      }}
    >
      <Popup>
        <div className="text-sm font-semibold text-ink">{issue.title}</div>
        <div className="text-xs text-gray-500 mt-0.5">Tap for details</div>
      </Popup>
    </Marker>
  )
}

export function MapView({ onIssueSelect }: { onIssueSelect?: (id: string) => void } = {}) {
  const { issues, setSelectedIssue } = useIssues()

  const handleMarkerSelect = (issue: Issue) => {
    setSelectedIssue(issue)
    onIssueSelect?.(issue.id)
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-soft overflow-hidden">
      <MapContainer
        center={[MAP_CENTER.lat, MAP_CENTER.lng]}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <FitBounds />
        {issues.map(issue => (
          <IssueMarker key={issue.id} issue={issue} onSelect={handleMarkerSelect} />
        ))}
      </MapContainer>
    </div>
  )
}
