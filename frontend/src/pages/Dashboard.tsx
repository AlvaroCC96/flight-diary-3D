import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plane, Globe, Map, TrendingUp, PlusCircle } from 'lucide-react'
import { useFlightStore } from '../store/flightStore'
import StatsCard from '../components/dashboard/StatsCard'
import FlightCard from '../components/flights/FlightCard'
import GlobeMap from '../components/map/GlobeMap'
import Button from '../components/ui/Button'
import { formatKm, flightsToGlobeArcs, flightsToGlobePoints } from '../utils/helpers'
import type { GlobeArc } from '../types'

export default function Dashboard() {
  const navigate = useNavigate()
  const { flights, stats, loading, fetchFlights, fetchStats, removeFlight } = useFlightStore()

  useEffect(() => {
    fetchFlights()
    fetchStats()
  }, [])

  const arcs = flightsToGlobeArcs(flights)
  const points = flightsToGlobePoints(flights)

  const handleArcClick = (arc: GlobeArc) => {
    navigate(`/flights/${arc.flightId}`)
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Panel</h1>
          <p className="text-sm text-slate-500 mt-0.5">Tu historial de vuelos de un vistazo</p>
        </div>
        <Button onClick={() => navigate('/flights/add')}>
          <PlusCircle className="w-4 h-4" />
          Nuevo Vuelo
        </Button>
      </div>

      {/* Stats grid */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            label="Total Vuelos"
            value={stats.total_flights}
            sub={stats.most_used_airline ? `vía ${stats.most_used_airline}` : undefined}
            icon={Plane}
            color="sky"
          />
          <StatsCard
            label="Km Volados"
            value={formatKm(stats.total_km)}
            icon={TrendingUp}
            color="purple"
          />
          <StatsCard
            label="Países"
            value={stats.total_countries}
            icon={Globe}
            color="emerald"
          />
          <StatsCard
            label="Ciudades"
            value={stats.total_cities}
            icon={Map}
            color="amber"
          />
        </div>
      )}

      {/* Globe + Recent flights */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Globe */}
        <div className="xl:col-span-3">
          <div className="glass rounded-xl border border-white/5 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <h2 className="font-semibold text-white text-sm">Rutas de Vuelo</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/map')}>
                Mapa completo →
              </Button>
            </div>
            {flights.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-500 gap-3">
                <Globe className="w-10 h-10 opacity-30" />
                <p className="text-sm">Aún no hay vuelos. ¡Agrega el primero!</p>
                <Button size="sm" onClick={() => navigate('/flights/add')}>Agregar Vuelo</Button>
              </div>
            ) : (
              <GlobeMap
                arcs={arcs}
                points={points}
                onArcClick={handleArcClick}
                height={380}
                autoRotate
              />
            )}
          </div>
        </div>

        {/* Recent flights */}
        <div className="xl:col-span-2">
          <div className="glass rounded-xl border border-white/5 h-full flex flex-col">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between shrink-0">
              <h2 className="font-semibold text-white text-sm">Vuelos Recientes</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/flights')}>
                Ver todos →
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-6 h-6 rounded-full border-2 border-sky-400/30 border-t-sky-400 animate-spin" />
                </div>
              ) : flights.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-slate-500 gap-2">
                  <Plane className="w-8 h-8 opacity-30" />
                  <p className="text-sm">Aún no hay vuelos registrados</p>
                </div>
              ) : (
                flights.slice(0, 5).map((flight) => (
                  <FlightCard
                    key={flight.id}
                    flight={flight}
                    onDelete={removeFlight}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick stats row */}
      {stats && stats.total_flights > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Asientos ventana', value: `${stats.window_pct}%` },
            { label: 'Asientos pasillo', value: `${stats.aisle_pct}%` },
            { label: 'Aerolíneas usadas', value: stats.airlines_used },
            { label: 'Ruta favorita', value: stats.most_repeated_route || '—' },
          ].map(({ label, value }) => (
            <div key={label} className="glass rounded-xl p-4 border border-white/5">
              <p className="text-xl font-bold text-white">{value}</p>
              <p className="text-xs text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
