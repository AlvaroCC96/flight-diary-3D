import { create } from 'zustand'
import type { Flight, Stats } from '../types'
import { getFlights, getStats, deleteFlight } from '../api/client'

interface FlightStore {
  flights: Flight[]
  stats: Stats | null
  loading: boolean
  error: string | null

  fetchFlights: (params?: Record<string, string | number | boolean>) => Promise<void>
  fetchStats: () => Promise<void>
  removeFlight: (id: number) => Promise<void>
  setError: (msg: string | null) => void
}

export const useFlightStore = create<FlightStore>((set) => ({
  flights: [],
  stats: null,
  loading: false,
  error: null,

  fetchFlights: async (params) => {
    set({ loading: true, error: null })
    try {
      const flights = await getFlights(params)
      set({ flights, loading: false })
    } catch {
      set({ error: 'Failed to load flights', loading: false })
    }
  },

  fetchStats: async () => {
    try {
      const stats = await getStats()
      set({ stats })
    } catch {
      set({ error: 'Failed to load stats' })
    }
  },

  removeFlight: async (id) => {
    await deleteFlight(id)
    set((state) => ({ flights: state.flights.filter((f) => f.id !== id) }))
  },

  setError: (error) => set({ error }),
}))
