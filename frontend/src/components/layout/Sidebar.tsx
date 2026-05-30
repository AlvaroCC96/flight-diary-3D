import { NavLink, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  LayoutDashboard, Globe, List, BarChart2, PlusCircle, Plane, LogOut, User,
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Panel' },
  { to: '/map', icon: Globe, label: 'Mapa Mundial' },
  { to: '/flights', icon: List, label: 'Mis Vuelos' },
  { to: '/flights/add', icon: PlusCircle, label: 'Nuevo Vuelo' },
  { to: '/stats', icon: BarChart2, label: 'Estadísticas' },
]

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="hidden md:flex flex-col w-60 min-h-screen bg-navy-800/80 border-r border-white/5 py-6 px-3 gap-1 shrink-0">
      <NavLink to="/" className="flex items-center gap-2.5 px-3 pb-6 mb-3 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center">
          <Plane className="w-4 h-4 text-sky-400" />
        </div>
        <span className="font-bold text-base gradient-text">Flight Diary</span>
      </NavLink>

      <nav className="flex flex-col gap-0.5">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5',
              )
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-white/5 space-y-1">
        {user && (
          <div className="px-3 py-2 flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-sky-500/20 flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-300 truncate">{user.name}</p>
              <p className="text-xs text-slate-600 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-red-400/5 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
