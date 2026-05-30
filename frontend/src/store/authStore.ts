import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

interface AuthUser {
  id: number
  name: string
  email: string
}

interface AuthStore {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const { data } = await axios.post('/api/auth/login', { email, password })
        set({ user: data.user, token: data.access_token, isAuthenticated: true })
      },

      register: async (name, email, password) => {
        const { data } = await axios.post('/api/auth/register', { name, email, password })
        set({ user: data.user, token: data.access_token, isAuthenticated: true })
      },

      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    { name: 'auth' }
  )
)
