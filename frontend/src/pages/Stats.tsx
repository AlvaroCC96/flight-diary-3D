import { useEffect } from 'react'
import { Plane, Globe, Map, TrendingUp, Award, BarChart2 } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts'
import { useFlightStore } from '../store/flightStore'
import StatsCard from '../components/dashboard/StatsCard'
import { formatKm } from '../utils/helpers'

const COLORS = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#f87171']

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass border border-white/10 rounded-lg px-3 py-2 text-sm shadow-xl">
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="text-white font-medium">{p.value} {p.name}</p>
      ))}
    </div>
  )
}

export default function StatsPage() {
  const { stats, fetchStats } = useFlightStore()

  useEffect(() => {
    fetchStats()
  }, [])

  if (!stats) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 border-sky-400/30 border-t-sky-400 animate-spin" />
      </div>
    )
  }

  if (stats.total_flights === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500 gap-3">
        <BarChart2 className="w-12 h-12 opacity-20" />
        <p>Aún no hay estadísticas — ¡agrega algunos vuelos primero!</p>
      </div>
    )
  }

  const seatData = [
    { name: 'Ventana', value: stats.window_pct },
    { name: 'Pasillo', value: stats.aisle_pct },
    { name: 'Medio', value: stats.middle_pct },
    { name: 'Desconocido', value: stats.unknown_seat_pct },
  ].filter((d) => d.value > 0)

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Estadísticas</h1>
        <p className="text-sm text-slate-500 mt-0.5">Tu resumen completo de viajes</p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard label="Total Vuelos" value={stats.total_flights} icon={Plane} color="sky" />
        <StatsCard label="Km Volados" value={formatKm(stats.total_km)} icon={TrendingUp} color="purple" />
        <StatsCard label="Países" value={stats.total_countries} icon={Globe} color="emerald" />
        <StatsCard label="Ciudades" value={stats.total_cities} icon={Map} color="amber" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Flights by year */}
        {stats.flights_by_year.length > 0 && (
          <div className="glass rounded-xl p-5 border border-white/5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-sky-400" /> Vuelos por Año
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.flights_by_year} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="count" name="vuelos" radius={[4, 4, 0, 0]}>
                  {stats.flights_by_year.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Seat distribution */}
        {seatData.length > 0 && (
          <div className="glass rounded-xl p-5 border border-white/5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-sky-400" /> Distribución de Asientos
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={seatData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, value }) => `${name} ${value}%`}
                  labelLine={false}
                >
                  {seatData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => `${v}%`} contentStyle={{ background: '#0f1729', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Top lists */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Top airlines */}
        {stats.top_airlines.length > 0 && (
          <div className="glass rounded-xl p-5 border border-white/5">
            <h3 className="text-sm font-semibold text-white mb-4">Aerolíneas Top</h3>
            <div className="space-y-3">
              {stats.top_airlines.map((a, i) => (
                <div key={a.airline} className="flex items-center gap-3">
                  <span className="text-xs text-slate-600 w-4">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-200 truncate">{a.airline}</p>
                    <div className="mt-1 h-1 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(a.count / stats.top_airlines[0].count) * 100}%`,
                          background: COLORS[i % COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{a.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top airports */}
        {stats.top_airports.length > 0 && (
          <div className="glass rounded-xl p-5 border border-white/5">
            <h3 className="text-sm font-semibold text-white mb-4">Aeropuertos Top</h3>
            <div className="space-y-3">
              {stats.top_airports.map((a, i) => (
                <div key={a.airport} className="flex items-center gap-3">
                  <span className="text-xs text-slate-600 w-4">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-200">
                      <span className="font-mono font-bold text-sky-400">{a.airport}</span>
                      {' '}· {a.city}
                    </p>
                    <div className="mt-1 h-1 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(a.count / stats.top_airports[0].count) * 100}%`,
                          background: COLORS[i % COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{a.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top countries */}
        {stats.top_countries.length > 0 && (
          <div className="glass rounded-xl p-5 border border-white/5">
            <h3 className="text-sm font-semibold text-white mb-4">Países Visitados</h3>
            <div className="space-y-3">
              {stats.top_countries.slice(0, 5).map((c, i) => (
                <div key={c.country} className="flex items-center gap-3">
                  <span className="text-xs text-slate-600 w-4">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-200 truncate">{c.country}</p>
                    <div className="mt-1 h-1 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(c.count / stats.top_countries[0].count) * 100}%`,
                          background: COLORS[i % COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{c.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Aerolínea favorita', value: stats.most_used_airline || '—' },
          { label: 'Ruta principal', value: stats.most_repeated_route || '—' },
          { label: 'Asiento favorito', value: stats.most_used_seat || '—' },
          { label: 'Aerolíneas usadas', value: stats.airlines_used },
        ].map(({ label, value }) => (
          <div key={label} className="glass rounded-xl p-4 border border-white/5">
            <p className="text-lg font-bold text-white truncate">{value}</p>
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
