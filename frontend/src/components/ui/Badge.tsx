import { clsx } from 'clsx'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info'
}

export default function Badge({ children, className, variant = 'default' }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
        {
          'bg-slate-400/10 text-slate-400 border-slate-400/20': variant === 'default',
          'bg-emerald-400/10 text-emerald-400 border-emerald-400/20': variant === 'success',
          'bg-amber-400/10 text-amber-400 border-amber-400/20': variant === 'warning',
          'bg-red-400/10 text-red-400 border-red-400/20': variant === 'error',
          'bg-sky-400/10 text-sky-400 border-sky-400/20': variant === 'info',
        },
        className,
      )}
    >
      {children}
    </span>
  )
}
