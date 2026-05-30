import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, PlusCircle, Plane, SlidersHorizontal, X } from 'lucide-react'
import { useFlightStore } from '../store/flightStore'
import FlightCard from '../components/flights/FlightCard'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'

const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026]
const TRIP_TYPES = ['work', 'vacation', 'family', 'other']

export default function FlightsPage() {
  const navigate = useNavigate()
  const { flights, loading, fetchFlights, removeFlight } = useFlightStore()
  const [showFilters, setShowFilters] = useState(false)
  const [search, setSearch] = useState('')
  const [year, setYear] = useState('')
  const [airline, setAirline] = useState('')
  const [tripType, setTripType] = useState('')
  const [timeFilter, setTimeFilter] = useState<'all' | 'past' | 'future'>('all')

  useEffect(() => {
    const params: Record<string, string | number | boolean> = {}
    if (search) params.search = search
    if (year) params.year = parseInt(year)
    if (airline) params.airline = airline
    if (tripType) params.trip_type = tripType
    if (timeFilter === 'past') params.past_only = true
    if (timeFilter === 'future') params.future_only = true
    fetchFlights(params)
  }, [search, year, airline, tripType, timeFilter])

  const clearFilters = () => {
    setSearch('')
    setYear('')
    setAirline('')
    setTripType('')
    setTimeFilter('all')
  }

  const hasFilters = search || year || airline || tripType || timeFilter !== 'all'

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Mis Vuelos</h1>
          <p className="text-sm text-slate-500 mt-0.5">{flights.length} vuelos registrados</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={showFilters ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filtros
          </Button>
          <Button size="sm" onClick={() => navigate('/flights/add')}>
            <PlusCircle className="w-3.5 h-3.5" />
            Agregar
          </Button>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
        <input
          type="text"
          placeholder="Buscar por número de vuelo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-slate-200 placeholder-slate-500 bg-white/5 border border-white/10 focus:outline-none focus:border-sky-400/50 focus:ring-1 focus:ring-sky-400/25 transition-colors"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="glass rounded-xl p-4 border border-white/5 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Select label="Año" value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="" className="bg-navy-800">Todos los años</option>
              {YEARS.map((y) => <option key={y} value={y} className="bg-navy-800">{y}</option>)}
            </Select>
            <Input
              label="Aerolínea"
              placeholder="ej. LATAM"
              value={airline}
              onChange={(e) => setAirline(e.target.value)}
            />
            <Select label="Tipo de viaje" value={tripType} onChange={(e) => setTripType(e.target.value)}>
              <option value="" className="bg-navy-800">Todos</option>
              <option value="work" className="bg-navy-800">Trabajo</option>
              <option value="vacation" className="bg-navy-800">Vacaciones</option>
              <option value="family" className="bg-navy-800">Familiar</option>
              <option value="other" className="bg-navy-800">Otro</option>
            </Select>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Período</label>
              <div className="flex rounded-lg overflow-hidden border border-white/10">
                {([
                  { val: 'all', label: 'Todos' },
                  { val: 'past', label: 'Pasados' },
                  { val: 'future', label: 'Futuros' },
                ] as const).map(({ val, label }) => (
                  <button
                    key={val}
                    onClick={() => setTimeFilter(val)}
                    className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
                      timeFilter === val ? 'bg-sky-500/20 text-sky-400' : 'text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="w-3.5 h-3.5" />
              Limpiar filtros
            </Button>
          )}
        </div>
      )}

      {/* Flight list */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-2 border-sky-400/30 border-t-sky-400 animate-spin" />
        </div>
      ) : flights.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
          <Plane className="w-12 h-12 opacity-20" />
          <p className="text-sm">No se encontraron vuelos</p>
          {!hasFilters && (
            <Button size="sm" onClick={() => navigate('/flights/add')}>
              <PlusCircle className="w-3.5 h-3.5" />
              Agregar tu primer vuelo
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {flights.map((flight) => (
            <FlightCard key={flight.id} flight={flight} onDelete={removeFlight} />
          ))}
        </div>
      )}
    </div>
  )
}
