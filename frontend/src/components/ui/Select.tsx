import { type SelectHTMLAttributes, forwardRef } from 'react'
import { clsx } from 'clsx'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className, children, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={clsx(
            'w-full px-3 py-2.5 rounded-lg text-sm text-slate-200',
            'bg-white/5 border border-white/10',
            'focus:outline-none focus:border-sky-400/50 focus:ring-1 focus:ring-sky-400/25',
            'transition-colors duration-200 appearance-none cursor-pointer',
            '[&>option]:bg-navy-800',
            error && 'border-red-400/50',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    )
  },
)
Select.displayName = 'Select'
export default Select
