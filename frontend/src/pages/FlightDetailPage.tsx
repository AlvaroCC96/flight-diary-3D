import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Plane, Calendar, Armchair, Clock, MapPin,
  Hash, Trash2, Edit3, Globe, CheckCircle,
} from 'lucide-react'
import { getFlight, updateFlight, deleteFlight } from '../api/client'
import type { Flight, FlightUpdate } from '../types'
import {
  formatDate, formatDateTime, formatKm, formatDuration,
  statusBg, tripTypeLabel, seatTypeIcon, isPastFlight,
} from '../utils/helpers'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import GlobeMap from '../components/map/GlobeMap'
import { clsx } from 'clsx'

export default function FlightDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [flight, setFlight] = useState<Flight | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editData, setEditData] = useState<FlightUpdate>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    getFlight(parseInt(id))
      .then((f) => { setFlight(f); setLoading(false) })
      .catch(() => { setLoading(false) })
  }, [id])

  const handleDelete = async () => {
    if (!flight || !confirm('¿Eliminar este vuelo?')) return
    await deleteFlight(flight.id)
    navigate('/flights')
  }

  const handleSave = async () => {
    if (!flight) return
    setSaving(true)
    try {
      const updated = await updateFlight(flight.id, editData)
      setFlight(updated)
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-sky-400/30 border-t-sky-400 animate-spin" />
      </div>
    )
  }

  if (!flight) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-slate-400">Vuelo no encontrado.</p>
        <Button variant="secondary" onClick={() => navigate('/flights')}>Volver a vuelos</Button>
      </div>
    )
  }

  const past = isPastFlight(flight)
  const miniArcs = flight.departure_latitude && flight.arrival_latitude ? [{
    startLat: flight.departure_latitude,
    startLng: flight.departure_longitude!,
    endLat: flight.arrival_latitude,
    endLng: flight.arrival_longitude!,
    color: past ? '#38bdf8' : '#818cf8',
    flightId: flight.id,
    label: `${flight.origin_iata} → ${flight.destination_iata}`,
  }] : []

  const miniPoints = [
    flight.departure_latitude && { lat: flight.departure_latitude, lng: flight.departure_longitude!, label: flight.origin_iata || '', color: '#38bdf8' },
    flight.arrival_latitude && { lat: flight.arrival_latitude, lng: flight.arrival_longitude!, label: flight.destination_iata || '', color: '#38bdf8' },
  ].filter(Boolean) as any[]

  return (
    <div className="max-w-4xl mx-auto space-y-6 fade-in">
      {/* Back + actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => { setEditing(!editing); setEditData({}) }}>
            <Edit3 className="w-3.5 h-3.5" />
            {editing ? 'Cancelar' : 'Editar'}
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete}>
            <Trash2 className="w-3.5 h-3.5" />
            Eliminar
          </Button>
        </div>
      </div>

      {/* Header card */}
      <div className="glass rounded-xl p-6 border border-white/5">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center', past ? 'bg-sky-500/15' : 'bg-purple-500/15')}>
              <Plane className={clsx('w-6 h-6', past ? 'text-sky-400' : 'text-purple-400')} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{flight.flight_number}</h1>
              <p className="text-slate-400">{flight.airline_name || 'Aerolínea desconocida'}</p>
            </div>
          </div>
          <span className={clsx('px-3 py-1 rounded-full text-xs font-medium border', statusBg(flight.status))}>
            {flight.status}
          </span>
        </div>

        {/* Route */}
        <div className="flex items-center gap-4">
          <div>
            <p className="text-3xl font-bold text-white">{flight.origin_iata || '???'}</p>
            <p className="text-sm text-slate-400 mt-0.5">{flight.departure_airport_name}</p>
            <p className="text-xs text-slate-500">{flight.departure_city}, {flight.departure_country}</p>
          </div>
          <div className="flex-1 flex flex-col items-center">
            <div className="flex items-center w-full gap-2">
              <div className="flex-1 h-px bg-gradient-to-r from-sky-400/50 to-sky-400/10" />
              <Plane className="w-5 h-5 text-sky-400" />
              <div className="flex-1 h-px bg-gradient-to-l from-sky-400/50 to-sky-400/10" />
            </div>
            <div className="mt-1 flex gap-4 text-xs text-slate-500">
              {flight.distance_km && <span>{formatKm(flight.distance_km)}</span>}
              {flight.duration_minutes && <span>{formatDuration(flight.duration_minutes)}</span>}
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-white">{flight.destination_iata || '???'}</p>
            <p className="text-sm text-slate-400 mt-0.5">{flight.arrival_airport_name}</p>
            <p className="text-xs text-slate-500">{flight.arrival_city}, {flight.arrival_country}</p>
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Schedule */}
        <div className="glass rounded-xl p-5 border border-white/5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" /> Horario
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Salida Programada', val: formatDateTime(flight.scheduled_departure) },
              { label: 'Salida Real', val: formatDateTime(flight.actual_departure) },
              { label: 'Llegada Programada', val: formatDateTime(flight.scheduled_arrival) },
              { label: 'Llegada Real', val: formatDateTime(flight.actual_arrival) },
            ].map(({ label, val }) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-slate-500">{label}</span>
                <span className="text-slate-200">{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Personal info */}
        <div className="glass rounded-xl p-5 border border-white/5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Armchair className="w-3.5 h-3.5" /> Mi Info
          </h3>
          {editing ? (
            <div className="space-y-3">
              <Input
                label="Asiento"
                placeholder="ej. 12A"
                value={editData.seat ?? flight.seat ?? ''}
                onChange={(e) => setEditData((p) => ({ ...p, seat: e.target.value }))}
              />
              <Select
                label="Tipo de Viaje"
                value={editData.trip_type ?? flight.trip_type}
                onChange={(e) => setEditData((p) => ({ ...p, trip_type: e.target.value }))}
              >
                <option value="work" className="bg-navy-800">Trabajo</option>
                <option value="vacation" className="bg-navy-800">Vacaciones</option>
                <option value="family" className="bg-navy-800">Familiar</option>
                <option value="other" className="bg-navy-800">Otro</option>
              </Select>
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 block">Notas</label>
                <textarea
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-lg text-sm text-slate-200 placeholder-slate-500 bg-white/5 border border-white/10 focus:outline-none focus:border-sky-400/50 focus:ring-1 focus:ring-sky-400/25 transition-colors resize-none"
                  value={editData.notes ?? flight.notes ?? ''}
                  onChange={(e) => setEditData((p) => ({ ...p, notes: e.target.value }))}
                />
              </div>
              <Button onClick={handleSave} loading={saving} size="sm">
                <CheckCircle className="w-3.5 h-3.5" /> Guardar cambios
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {[
                { label: 'Asiento', val: flight.seat ? `${flight.seat} ${seatTypeIcon(flight.seat_type)}` : '—' },
                { label: 'Tipo asiento', val: flight.seat_type || '—' },
                { label: 'Tipo de viaje', val: tripTypeLabel(flight.trip_type) },
                { label: 'Avión', val: flight.aircraft_model || '—' },
                { label: 'Terminal', val: flight.terminal || '—' },
                { label: 'Puerta', val: flight.gate || '—' },
              ].map(({ label, val }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-slate-500">{label}</span>
                  <span className="text-slate-200">{val}</span>
                </div>
              ))}
              {flight.notes && (
                <div className="pt-3 border-t border-white/5">
                  <p className="text-xs text-slate-500 mb-1">Notas</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{flight.notes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mini map */}
      {miniArcs.length > 0 && (
        <div className="glass rounded-xl border border-white/5 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400" /> Mapa de Ruta
            </h3>
          </div>
          <GlobeMap arcs={miniArcs} points={miniPoints} height={300} autoRotate={false} />
        </div>
      )}
    </div>
  )
}
