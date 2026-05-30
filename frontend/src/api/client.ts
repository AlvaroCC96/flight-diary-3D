import axios from 'axios'
import type { Flight, FlightCreate, FlightUpdate, FlightSearchResult, Airport, Stats } from '../types'

const BASE = import.meta.env.VITE_API_URL ?? '/api'

const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
})

// Adjunta el JWT en cada request
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('auth')
  if (raw) {
    try {
      const { state } = JSON.parse(raw)
      if (state?.token) config.headers.Authorization = `Bearer ${state.token}`
    } catch {}
  }
  return config
})

// Redirige al login si el token expiró
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('auth')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Flights
export const searchFlight = async (flight_number: string, date: string): Promise<FlightSearchResult> => {
  const { data } = await api.post('/flights/search', { flight_number, date })
  return data
}
export const createFlight = async (flight: FlightCreate): Promise<Flight> => {
  const { data } = await api.post('/flights/', flight)
  return data
}
export const getFlights = async (params?: Record<string, string | number | boolean>): Promise<Flight[]> => {
  const { data } = await api.get('/flights/', { params })
  return data
}
export const getFlight = async (id: number): Promise<Flight> => {
  const { data } = await api.get(`/flights/${id}`)
  return data
}
export const updateFlight = async (id: number, update: FlightUpdate): Promise<Flight> => {
  const { data } = await api.put(`/flights/${id}`, update)
  return data
}
export const deleteFlight = async (id: number): Promise<void> => {
  await api.delete(`/flights/${id}`)
}

// Airports
export const getAirports = async (q?: string): Promise<Airport[]> => {
  const { data } = await api.get('/airports/', { params: q ? { q } : undefined })
  return data
}

// Stats
export const getStats = async (): Promise<Stats> => {
  const { data } = await api.get('/stats/')
  return data
}
