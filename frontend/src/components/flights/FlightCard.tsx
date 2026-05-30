import { useNavigate } from 'react-router-dom'
import { Plane, Calendar, Armchair, Trash2, ExternalLink } from 'lucide-react'
import type { Flight } from '../../types'
import { formatDate, formatTime, formatKm, statusBg, tripTypeLabel, isPastFlight } from '../../utils/helpers'
import { clsx } from 'clsx'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

interface FlightCardProps {
  flight: Flight
  onDelete?: (id: number) => void
}

export default function FlightCard({ flight, onDelete }: FlightCardProps) {
  const navigate = useNavigate()
  const past = isPastFlight(flight)

  return (
    <div
      className={clsx(
        'glass rounded-xl p-4 hover:bg-white/[0.06] transition-all duration-200 cursor-pointer group',
        'border border-white/5 hover:border-white/10',
      )}
      onClick={() => navigate(`/flights/${flight.id}`)}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={clsx(
            'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
            past ? 'bg-sky-500/15' : 'bg-accent/15',
          )}>
            <Plane className={clsx('w-4 h-4', past ? 'text-sky-400' : 'text-accent')} />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm truncate">{flight.flight_number}</p>
            <p className="text-xs text-slate-500 truncate">{flight.airline_name || 'Aerolínea desconocida'}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Badge className={statusBg(flight.status)}>
            {flight.status}
          </Badge>
        </div>
      </div>

      {/* Route */}
      <div className="flex items-center gap-3 mb-3">
        <div className="text-center">
          <p className="text-lg font-bold text-white">{flight.origin_iata || '???'}</p>
          <p className="text-xs text-slate-500 truncate max-w-[80px]">{flight.departure_city || ''}</p>
          {flight.scheduled_departure && (
            <p className="text-xs text-slate-400 mt-0.5">{formatTime(flight.scheduled_departure)}</p>
          )}
        </div>
        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full flex items-center gap-1">
            <div className="flex-1 h-px bg-gradient-to-r from-sky-400/30 to-sky-400/10" />
            <Plane className="w-3 h-3 text-sky-400 shrink-0" />
            <div className="flex-1 h-px bg-gradient-to-l from-sky-400/30 to-sky-400/10" />
          </div>
          {flight.distance_km && (
            <p className="text-xs text-slate-500">{formatKm(flight.distance_km)}</p>
          )}
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-white">{flight.destination_iata || '???'}</p>
          <p className="text-xs text-slate-500 truncate max-w-[80px]">{flight.arrival_city || ''}</p>
          {flight.scheduled_arrival && (
            <p className="text-xs text-slate-400 mt-0.5">{formatTime(flight.scheduled_arrival)}</p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-white/5">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatDate(flight.scheduled_departure)}
          </span>
          {flight.seat && (
            <span className="flex items-center gap-1">
              <Armchair className="w-3 h-3" />
              {flight.seat}
            </span>
          )}
          {flight.trip_type && (
            <span>{tripTypeLabel(flight.trip_type)}</span>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            onClick={(e) => { e.stopPropagation(); navigate(`/flights/${flight.id}`) }}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          {onDelete && (
            <button
              className="p-1.5 rounded text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
              onClick={(e) => { e.stopPropagation(); onDelete(flight.id) }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
