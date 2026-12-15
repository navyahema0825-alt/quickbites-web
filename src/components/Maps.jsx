import { useEffect, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { useT } from '../app/i18n'

const emoji = (e) => L.divIcon({ html: e, className: 'emoji-marker', iconSize: [28, 28], iconAnchor: [14, 14] })
export const ICONS = { restaurant: emoji('🍽️'), home: emoji('🏠'), rider: emoji('🛵'), pin: emoji('📍') }
export const DEFAULT_CENTER = [16.3067, 80.4365] // Guntur

const Tiles = () => (
  <TileLayer
    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  />
)

function Fit({ points }) {
  const map = useMap()
  const key = points.map((p) => p.join(',')).join('|')
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 16 })
    else if (points.length === 1) map.setView(points[0], 15)
  }, [key]) // eslint-disable-line
  return null
}

// Order map: restaurant, customer and the live rider position
export function TrackMap({ restaurant, destination, rider, height = 320 }) {
  const pts = [restaurant, destination, rider].filter(Boolean).map((p) => [p.lat, p.lng])
  return (
    <div style={{ height }} className="overflow-hidden rounded-xl border border-gray-200">
      <MapContainer center={pts[0] || DEFAULT_CENTER} zoom={13} scrollWheelZoom={false}>
        <Tiles />
        <Fit points={pts} />
        {restaurant && <Marker position={[restaurant.lat, restaurant.lng]} icon={ICONS.restaurant}><Popup>Restaurant</Popup></Marker>}
        {destination && <Marker position={[destination.lat, destination.lng]} icon={ICONS.home}><Popup>Delivery address</Popup></Marker>}
        {rider && <Marker position={[rider.lat, rider.lng]} icon={ICONS.rider}><Popup>Delivery partner</Popup></Marker>}
        {restaurant && destination && (
          <Polyline positions={[[restaurant.lat, restaurant.lng], [destination.lat, destination.lng]]} pathOptions={{ color: '#f97316', dashArray: '6 8', weight: 3 }} />
        )}
      </MapContainer>
    </div>
  )
}

function ClickHandler({ onPick }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

// Pick a location: click the map, drag the pin, search a place, or use GPS
export function MapPicker({ value, onChange, height = 280 }) {
  const { t } = useT()
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const reverse = async (pos) => {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.lat}&lon=${pos.lng}`)
      const j = await r.json()
      return j.display_name
    } catch {
      return undefined
    }
  }
  const pick = async (pos) => onChange({ ...pos, text: await reverse(pos) })

  const search = async (e) => {
    e.preventDefault()
    if (!q.trim()) return
    setBusy(true)
    setMsg('')
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`)
      const j = await r.json()
      if (!j.length) setMsg('No place found')
      else onChange({ lat: +j[0].lat, lng: +j[0].lon, text: j[0].display_name })
    } catch {
      setMsg('Search failed. Click the map instead.')
    }
    setBusy(false)
  }

  const locate = () => {
    if (!navigator.geolocation) return setMsg('Geolocation not supported')
    navigator.geolocation.getCurrentPosition(
      (p) => pick({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setMsg('Could not get your location. Click the map instead.'),
    )
  }

  return (
    <div>
      <form onSubmit={search} className="mb-2 flex gap-2">
        <input className="input" placeholder={t('map.searchPh')} value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-outline" disabled={busy}>{t('map.search')}</button>
        <button type="button" className="btn-outline whitespace-nowrap" onClick={locate}>{t('map.myLocation')}</button>
      </form>
      {msg && <p className="mb-2 text-xs text-red-500">{msg}</p>}
      <div style={{ height }} className="overflow-hidden rounded-xl border border-gray-200">
        <MapContainer center={value?.lat ? [value.lat, value.lng] : DEFAULT_CENTER} zoom={13}>
          <Tiles />
          <ClickHandler onPick={pick} />
          <Fit points={value?.lat ? [[value.lat, value.lng]] : []} />
          {value?.lat && (
            <Marker
              draggable
              position={[value.lat, value.lng]}
              icon={ICONS.pin}
              eventHandlers={{ dragend: (e) => pick({ lat: e.target.getLatLng().lat, lng: e.target.getLatLng().lng }) }}
            />
          )}
        </MapContainer>
      </div>
      <p className="mt-1 text-xs text-gray-500">{t('map.hint')}</p>
    </div>
  )
}
