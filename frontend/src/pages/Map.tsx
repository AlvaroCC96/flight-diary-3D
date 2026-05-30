import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFlightStore } from '../store/flightStore'
import GlobeMap from '../components/map/GlobeMap'
import { flightsToGlobeArcs, flightsToGlobePoints } from '../utils/helpers'
import type { GlobeArc } from '../types'

export default function MapPage() {
  const navigate = useNavigate()
  const { flights, fetchFlights } = useFlightStore()

  useEffect(() => {
    if (flights.length === 0) fetchFlights()
  }, [])

  const arcs = flightsToGlobeArcs(flights)
  const points = flightsToGlobePoints(flights)

  const handleArcClick = (arc: GlobeArc) => {
    navigate(`/flights/${arc.flightId}`)
  }

  return (
    <div className="fade-in -m-4 md:-m-6 h-[calc(100vh-4rem)] md:h-[calc(100vh-2rem)] relative">
      <GlobeMap
        arcs={arcs}
        points={points}
        onArcClick={handleArcClick}
        height={typeof window !== 'undefined' ? window.innerHeight - 48 : 700}
        autoRotate={arcs.length === 0}
      />
      {/* Overlay info */}
      <div className="absolute top-4 left-4 glass rounded-xl px-4 py-3 border border-white/5 text-sm">
        <p className="text-white font-medium">{arcs.length} rutas</p>
        <p className="text-slate-500 text-xs">{points.length} aeropuertos visitados</p>
      </div>
      <div className="absolute bottom-4 right-4 glass rounded-xl px-3 py-2 border border-white/5 text-xs text-slate-500 flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 rounded bg-sky-400 inline-block" />
          Vuelos pasados
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 rounded bg-purple-400 inline-block" />
          Próximos
        </span>
      </div>
    </div>
  )
}
