import { useState } from 'react'
import { Search, CheckCircle, AlertCircle, Plus } from 'lucide-react'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'
import { searchFlight, createFlight, getAirports } from '../../api/client'
import type { FlightCreate } from '../../types'
import { useNavigate } from 'react-router-dom'

const TRIP_TYPES = ['work', 'vacation', 'family', 'other']
const STATUSES = ['scheduled', 'active', 'landed', 'cancelled', 'delayed', 'unknown']

function toDatetimeLocal(iso?: string): string {
  if (!iso) return ''
  return iso.replace('Z', '').substring(0, 16)
}

function fromDatetimeLocal(val: string): string | undefined {
  if (!val) return undefined
  return new Date(val).toISOString()
}

export default function FlightForm() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'search' | 'form'>('search')
  const [searchNum, setSearchNum] = useState('')
  const [searchDate, setSearchDate] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchMsg, setSearchMsg] = useState<{ type: 'success' | 'warn'; text: string } | null>(null)

  const [form, setForm] = useState<FlightCreate>({
    flight_number: '',
    trip_type: 'other',
    status: 'unknown',
  })
  const [saving, setSaving] = useState(false)
  const [airportQuery, setAirportQuery] = useState('')
  const [airportSuggestions, setAirportSuggestions] = useState<any[]>([])
  const [activeAirportField, setActiveAirportField] = useState<'origin' | 'dest' | null>(null)

  const handleSearch = async () => {
    if (!searchNum.trim() || !searchDate) return
    setSearching(true)
    setSearchMsg(null)
    try {
      const result = await searchFlight(searchNum.trim().toUpperCase(), searchDate)
      if (result.found && result.data) {
        setForm((prev) => ({
          ...prev,
          flight_number: searchNum.trim().toUpperCase(),
          ...result.data,
        }))
        setSearchMsg({ type: 'success', text: '¡Vuelo encontrado! Revisa los detalles abajo.' })
      } else {
        setForm((prev) => ({ ...prev, flight_number: searchNum.trim().toUpperCase() }))
        setSearchMsg({ type: 'warn', text: 'Vuelo no encontrado en la API (solo disponible para vuelos de los últimos 7 días y próximos). Completa los datos manualmente.' })
      }
    } catch {
      setForm((prev) => ({ ...prev, flight_number: searchNum.trim().toUpperCase() }))
      setSearchMsg({ type: 'warn', text: 'No se pudo conectar con la API. Completa los datos manualmente.' })
    } finally {
      setSearching(false)
      setStep('form')
    }
  }

  const handleAirportSearch = async (q: string, field: 'origin' | 'dest') => {
    setAirportQuery(q)
    setActiveAirportField(field)
    if (q.length < 2) { setAirportSuggestions([]); return }
    const results = await getAirports(q)
    setAirportSuggestions(results)
  }

  const selectAirport = (apt: any, field: 'origin' | 'dest') => {
    if (field === 'origin') {
      setForm((p) => ({
        ...p,
        origin_iata: apt.iata,
        departure_airport_name: apt.name,
        departure_city: apt.city,
        departure_country: apt.country,
        departure_latitude: apt.latitude,
        departure_longitude: apt.longitude,
      }))
    } else {
      setForm((p) => ({
        ...p,
        destination_iata: apt.iata,
        arrival_airport_name: apt.name,
        arrival_city: apt.city,
        arrival_country: apt.country,
        arrival_latitude: apt.latitude,
        arrival_longitude: apt.longitude,
      }))
    }
    setAirportSuggestions([])
    setActiveAirportField(null)
    setAirportQuery('')
  }

  const handleSave = async () => {
    if (!form.flight_number) return
    setSaving(true)
    try {
      const flight = await createFlight(form)
      navigate(`/flights/${flight.id}`)
    } catch (err: any) {
      alert(err?.response?.data?.detail || 'Error al guardar el vuelo')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Search step */}
      <div className="glass rounded-xl p-6 border border-white/5">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Paso 1 — Buscar vuelo
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            label="Número de Vuelo"
            placeholder="ej. LA240, AA100"
            value={searchNum}
            onChange={(e) => setSearchNum(e.target.value.toUpperCase())}
            className="sm:flex-1"
          />
          <Input
            label="Fecha"
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            className="sm:w-44"
          />
          <div className="flex items-end">
            <Button onClick={handleSearch} loading={searching} className="w-full sm:w-auto">
              <Search className="w-4 h-4" />
              Buscar
            </Button>
          </div>
        </div>

        {searchMsg && (
          <div className={`mt-3 flex items-start gap-2 text-sm p-3 rounded-lg border ${
            searchMsg.type === 'success'
              ? 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400'
              : 'bg-amber-400/10 border-amber-400/20 text-amber-400'
          }`}>
            {searchMsg.type === 'success'
              ? <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
              : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            }
            {searchMsg.text}
          </div>
        )}
      </div>

      {/* Form step */}
      {step === 'form' && (
        <div className="glass rounded-xl p-6 border border-white/5 space-y-6">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
            Paso 2 — Detalles del vuelo
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Número de Vuelo *"
              value={form.flight_number}
              onChange={(e) => setForm((p) => ({ ...p, flight_number: e.target.value.toUpperCase() }))}
            />
            <Input
              label="Aerolínea"
              value={form.airline_name || ''}
              onChange={(e) => setForm((p) => ({ ...p, airline_name: e.target.value }))}
            />
          </div>

          {/* Origin airport */}
          <div className="space-y-2">
            <div className="relative">
              <Input
                label="Aeropuerto Origen (IATA o nombre)"
                placeholder="Buscar: JFK, Santiago, GRU..."
                value={form.origin_iata ? `${form.origin_iata} – ${form.departure_city || ''}` : airportQuery}
                onChange={(e) => {
                  if (form.origin_iata) setForm((p) => ({ ...p, origin_iata: undefined, departure_city: undefined }))
                  handleAirportSearch(e.target.value, 'origin')
                }}
              />
              {activeAirportField === 'origin' && airportSuggestions.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 bg-navy-800 border border-white/10 rounded-lg shadow-xl overflow-hidden">
                  {airportSuggestions.slice(0, 6).map((apt) => (
                    <li
                      key={apt.iata}
                      className="px-3 py-2.5 cursor-pointer hover:bg-white/5 flex items-center gap-3"
                      onClick={() => selectAirport(apt, 'origin')}
                    >
                      <span className="font-mono font-bold text-sky-400 text-sm w-10">{apt.iata}</span>
                      <span className="text-sm text-slate-300 truncate">{apt.name}</span>
                      <span className="text-xs text-slate-500 ml-auto shrink-0">{apt.country}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Destination airport */}
          <div className="space-y-2">
            <div className="relative">
              <Input
                label="Aeropuerto Destino (IATA o nombre)"
                placeholder="Buscar: MIA, Paris, SCL..."
                value={form.destination_iata ? `${form.destination_iata} – ${form.arrival_city || ''}` : airportQuery}
                onChange={(e) => {
                  if (form.destination_iata) setForm((p) => ({ ...p, destination_iata: undefined, arrival_city: undefined }))
                  handleAirportSearch(e.target.value, 'dest')
                }}
              />
              {activeAirportField === 'dest' && airportSuggestions.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 bg-navy-800 border border-white/10 rounded-lg shadow-xl overflow-hidden">
                  {airportSuggestions.slice(0, 6).map((apt) => (
                    <li
                      key={apt.iata}
                      className="px-3 py-2.5 cursor-pointer hover:bg-white/5 flex items-center gap-3"
                      onClick={() => selectAirport(apt, 'dest')}
                    >
                      <span className="font-mono font-bold text-sky-400 text-sm w-10">{apt.iata}</span>
                      <span className="text-sm text-slate-300 truncate">{apt.name}</span>
                      <span className="text-xs text-slate-500 ml-auto shrink-0">{apt.country}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Salida Programada"
              type="datetime-local"
              value={toDatetimeLocal(form.scheduled_departure)}
              onChange={(e) => setForm((p) => ({ ...p, scheduled_departure: fromDatetimeLocal(e.target.value) }))}
            />
            <Input
              label="Llegada Programada"
              type="datetime-local"
              value={toDatetimeLocal(form.scheduled_arrival)}
              onChange={(e) => setForm((p) => ({ ...p, scheduled_arrival: fromDatetimeLocal(e.target.value) }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Asiento (ej. 12A)"
              placeholder="12A"
              value={form.seat || ''}
              onChange={(e) => setForm((p) => ({ ...p, seat: e.target.value }))}
            />
            <Select
              label="Tipo de Viaje"
              value={form.trip_type || 'other'}
              onChange={(e) => setForm((p) => ({ ...p, trip_type: e.target.value }))}
            >
              <option value="work" className="bg-navy-800">Trabajo</option>
              <option value="vacation" className="bg-navy-800">Vacaciones</option>
              <option value="family" className="bg-navy-800">Familiar</option>
              <option value="other" className="bg-navy-800">Otro</option>
            </Select>
            <Select
              label="Estado"
              value={form.status || 'unknown'}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="scheduled" className="bg-navy-800">Programado</option>
              <option value="active" className="bg-navy-800">Activo</option>
              <option value="landed" className="bg-navy-800">Aterrizado</option>
              <option value="cancelled" className="bg-navy-800">Cancelado</option>
              <option value="delayed" className="bg-navy-800">Retrasado</option>
              <option value="unknown" className="bg-navy-800">Desconocido</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Modelo de Avión"
              placeholder="ej. Boeing 787"
              value={form.aircraft_model || ''}
              onChange={(e) => setForm((p) => ({ ...p, aircraft_model: e.target.value }))}
            />
            <Input
              label="Terminal"
              placeholder="e.g. T2"
              value={form.terminal || ''}
              onChange={(e) => setForm((p) => ({ ...p, terminal: e.target.value }))}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 block">
              Notas Personales
            </label>
            <textarea
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg text-sm text-slate-200 placeholder-slate-500 bg-white/5 border border-white/10 focus:outline-none focus:border-sky-400/50 focus:ring-1 focus:ring-sky-400/25 transition-colors resize-none"
              placeholder="Notas del viaje, recuerdos, observaciones..."
              value={form.notes || ''}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setStep('search')} className="flex-1 sm:flex-none">
              Volver
            </Button>
            <Button onClick={handleSave} loading={saving} className="flex-1">
              <Plus className="w-4 h-4" />
              Guardar Vuelo
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
