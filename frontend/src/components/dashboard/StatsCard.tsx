import { clsx } from 'clsx'
import type { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  label: string
  value: string | number
  sub?: string
  icon: LucideIcon
  color?: 'sky' | 'purple' | 'emerald' | 'amber'
  trend?: string
}

const colorMap = {
  sky: { icon: 'text-sky-400', bg: 'bg-sky-400/10', glow: 'shadow-sky-400/10' },
  purple: { icon: 'text-purple-400', bg: 'bg-purple-400/10', glow: 'shadow-purple-400/10' },
  emerald: { icon: 'text-emerald-400', bg: 'bg-emerald-400/10', glow: 'shadow-emerald-400/10' },
  amber: { icon: 'text-amber-400', bg: 'bg-amber-400/10', glow: 'shadow-amber-400/10' },
}

export default function StatsCard({ label, value, sub, icon: Icon, color = 'sky', trend }: StatsCardProps) {
  const c = colorMap[color]
  return (
    <div className={clsx('glass rounded-xl p-5 border border-white/5 flex flex-col gap-3', `shadow-lg ${c.glow}`)}>
      <div className="flex items-center justify-between">
        <div className={clsx('w-9 h-9 rounded-lg flex items-center justify-center', c.bg)}>
          <Icon className={clsx('w-4.5 h-4.5', c.icon)} />
        </div>
        {trend && (
          <span className="text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">{trend}</span>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-white leading-none">{value}</p>
        <p className="text-sm text-slate-400 mt-1">{label}</p>
        {sub && <p className="text-xs text-slate-600 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
