import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Menu, X, Plane, PlusCircle,
  LayoutDashboard, Globe, List, BarChart2,
} from 'lucide-react'
import { clsx } from 'clsx'
import Button from '../ui/Button'

const links = [
  { to: '/dashboard', label: 'Panel', icon: LayoutDashboard },
  { to: '/map', label: 'Mapa Mundial', icon: Globe },
  { to: '/flights', label: 'Mis Vuelos', icon: List },
  { to: '/stats', label: 'Estadísticas', icon: BarChart2 },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <>
      <header className="md:hidden sticky top-0 z-50 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2">
          <Plane className="w-5 h-5 text-sky-400" />
          <span className="font-bold gradient-text">Flight Diary</span>
        </NavLink>

        <div className="flex items-center gap-2">
          <Button size="sm" onClick={() => navigate('/flights/add')}>
            <PlusCircle className="w-3.5 h-3.5" />
            Agregar
          </Button>
          <button
            onClick={() => setOpen(!open)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Full-screen overlay menu — fixed so it's never clipped by overflow:hidden */}
      {open && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          {/* Drawer */}
          <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-navy-800 border-b border-white/10 shadow-2xl">
            {/* Header row inside drawer */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <Plane className="w-5 h-5 text-sky-400" />
                <span className="font-bold gradient-text">Flight Diary</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* Links */}
            <nav className="p-3 flex flex-col gap-1">
              {links.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sky-500/15 text-sky-400 border border-sky-500/20'
                        : 'text-slate-400 hover:text-white hover:bg-white/5',
                    )
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </NavLink>
              ))}
              <div className="mt-2 pt-2 border-t border-white/5">
                <Button
                  className="w-full"
                  onClick={() => { setOpen(false); navigate('/flights/add') }}
                >
                  <PlusCircle className="w-4 h-4" />
                  Nuevo Vuelo
                </Button>
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  )
}
