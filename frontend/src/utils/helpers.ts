import { format, parseISO, isPast } from 'date-fns'
import type { Flight, GlobeArc, GlobePoint } from '../types'

export function formatDate(iso?: string): string {
  if (!iso) return '—'
  try {
    return format(parseISO(iso), 'MMM d, yyyy')
  } catch {
    return iso
  }
}

export function formatDateTime(iso?: string): string {
  if (!iso) return '—'
  try {
    return format(parseISO(iso), 'MMM d, yyyy HH:mm')
  } catch {
    return iso
  }
}

export function formatTime(iso?: string): string {
  if (!iso) return '—'
  try {
    return format(parseISO(iso), 'HH:mm')
  } catch {
    return iso
  }
}

export function formatKm(km?: number): string {
  if (!km) return '—'
  if (km >= 1000) return `${(km / 1000).toFixed(1)}k km`
  return `${Math.round(km)} km`
}

export function formatDuration(minutes?: number): string {
  if (!minutes) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

export function isPastFlight(flight: Flight): boolean {
  if (!flight.scheduled_departure) return false
  return isPast(parseISO(flight.scheduled_departure))
}

export function statusColor(status?: string): string {
  switch (status) {
    case 'landed': return 'text-emerald-400'
    case 'active': return 'text-sky-400'
    case 'scheduled': return 'text-blue-400'
    case 'delayed': return 'text-amber-400'
    case 'cancelled': return 'text-red-400'
    default: return 'text-slate-400'
  }
}

export function statusBg(status?: string): string {
  switch (status) {
    case 'landed': return 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20'
    case 'active': return 'bg-sky-400/10 text-sky-400 border-sky-400/20'
    case 'scheduled': return 'bg-blue-400/10 text-blue-400 border-blue-400/20'
    case 'delayed': return 'bg-amber-400/10 text-amber-400 border-amber-400/20'
    case 'cancelled': return 'bg-red-400/10 text-red-400 border-red-400/20'
    default: return 'bg-slate-400/10 text-slate-400 border-slate-400/20'
  }
}

export function tripTypeLabel(type?: string): string {
  switch (type) {
    case 'work': return 'Trabajo'
    case 'vacation': return 'Vacaciones'
    case 'family': return 'Familiar'
    default: return 'Otro'
  }
}

export function seatTypeIcon(type?: string): string {
  switch (type) {
    case 'window': return '🪟'
    case 'aisle': return '🚶'
    case 'middle': return '👥'
    default: return '💺'
  }
}

export function flightsToGlobeArcs(flights: Flight[]): GlobeArc[] {
  return flights
    .filter(
      (f) =>
        f.departure_latitude &&
        f.departure_longitude &&
        f.arrival_latitude &&
        f.arrival_longitude,
    )
    .map((f) => ({
      startLat: f.departure_latitude!,
      startLng: f.departure_longitude!,
      endLat: f.arrival_latitude!,
      endLng: f.arrival_longitude!,
      color: isPastFlight(f) ? '#38bdf8' : '#818cf8',
      flightId: f.id,
      label: `${f.origin_iata || ''} → ${f.destination_iata || ''} · ${f.flight_number}`,
    }))
}

export function flightsToGlobePoints(flights: Flight[]): GlobePoint[] {
  const seen = new Set<string>()
  const points: GlobePoint[] = []

  for (const f of flights) {
    if (f.departure_latitude && f.departure_longitude && f.origin_iata && !seen.has(f.origin_iata)) {
      seen.add(f.origin_iata)
      points.push({
        lat: f.departure_latitude,
        lng: f.departure_longitude,
        label: `${f.origin_iata} · ${f.departure_city || ''}`,
        color: '#38bdf8',
      })
    }
    if (f.arrival_latitude && f.arrival_longitude && f.destination_iata && !seen.has(f.destination_iata)) {
      seen.add(f.destination_iata)
      points.push({
        lat: f.arrival_latitude,
        lng: f.arrival_longitude,
        label: `${f.destination_iata} · ${f.arrival_city || ''}`,
        color: '#38bdf8',
      })
    }
  }
  return points
}
