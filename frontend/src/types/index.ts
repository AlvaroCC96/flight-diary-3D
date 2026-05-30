export interface Airport {
  id: number
  iata: string
  icao?: string
  name: string
  city: string
  country: string
  latitude: number
  longitude: number
  timezone?: string
}

export type FlightStatus = 'scheduled' | 'active' | 'landed' | 'cancelled' | 'delayed' | 'unknown'
export type TripType = 'work' | 'vacation' | 'family' | 'other'
export type SeatType = 'window' | 'middle' | 'aisle' | 'unknown'

export interface Flight {
  id: number
  flight_number: string
  airline_name?: string
  airline_iata?: string
  origin_iata?: string
  destination_iata?: string
  departure_airport_name?: string
  arrival_airport_name?: string
  departure_city?: string
  arrival_city?: string
  departure_country?: string
  arrival_country?: string
  departure_latitude?: number
  departure_longitude?: number
  arrival_latitude?: number
  arrival_longitude?: number
  scheduled_departure?: string
  actual_departure?: string
  scheduled_arrival?: string
  actual_arrival?: string
  status: FlightStatus
  terminal?: string
  gate?: string
  aircraft_model?: string
  seat?: string
  seat_type?: SeatType
  trip_type: TripType
  distance_km?: number
  duration_minutes?: number
  notes?: string
  created_at?: string
  updated_at?: string
}

export interface FlightCreate {
  flight_number: string
  airline_name?: string
  airline_iata?: string
  origin_iata?: string
  destination_iata?: string
  departure_airport_name?: string
  arrival_airport_name?: string
  departure_city?: string
  arrival_city?: string
  departure_country?: string
  arrival_country?: string
  departure_latitude?: number
  departure_longitude?: number
  arrival_latitude?: number
  arrival_longitude?: number
  scheduled_departure?: string
  scheduled_arrival?: string
  status?: string
  aircraft_model?: string
  seat?: string
  trip_type?: string
  distance_km?: number
  duration_minutes?: number
  notes?: string
}

export interface FlightUpdate {
  seat?: string
  trip_type?: string
  notes?: string
  status?: string
  terminal?: string
  gate?: string
}

export interface FlightSearchResult {
  found: boolean
  data?: Partial<FlightCreate>
  message?: string
}

export interface AirlineCount { airline: string; count: number }
export interface RouteCount { origin: string; destination: string; count: number }
export interface AirportCount { airport: string; city: string; count: number }
export interface CountryCount { country: string; count: number }
export interface FlightsByYear { year: number; count: number; km: number }

export interface Stats {
  total_flights: number
  total_km: number
  total_countries: number
  total_cities: number
  airlines_used: number
  most_used_airline?: string
  most_repeated_route?: string
  most_used_seat?: string
  window_pct: number
  aisle_pct: number
  middle_pct: number
  unknown_seat_pct: number
  last_flight?: Partial<Flight>
  next_flight?: Partial<Flight>
  flights_by_year: FlightsByYear[]
  top_airlines: AirlineCount[]
  top_airports: AirportCount[]
  top_routes: RouteCount[]
  top_countries: CountryCount[]
}

export interface GlobeArc {
  startLat: number
  startLng: number
  endLat: number
  endLng: number
  color: string
  flightId: number
  label: string
}

export interface GlobePoint {
  lat: number
  lng: number
  label: string
  color: string
}
