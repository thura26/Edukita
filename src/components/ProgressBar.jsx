import { cn } from '../lib/utils'

export default function ProgressBar({
  value = 0,
  className,
  barClassName,
  size = 'md',
}) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0))
  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' }

  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800',
        heights[size],
        className
      )}
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          'h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all duration-500',
          barClassName
        )}
        style={{ width: `${safe}%` }}
      />
    </div>
  )
}
