import { Star } from 'lucide-react'
import { cn, formatCompact } from '../lib/utils'

export default function RatingStars({
  rating = 0,
  count,
  size = 'sm',
  showValue = true,
  className,
}) {
  const stars = [1, 2, 3, 4, 5]
  const starSize = size === 'lg' ? 'size-4.5' : size === 'xs' ? 'size-3' : 'size-3.5'

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <div className="flex items-center gap-0.5">
        {stars.map((star) => (
          <Star
            key={star}
            className={cn(
              starSize,
              star <= Math.round(Number(rating) || 0)
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700'
            )}
          />
        ))}
      </div>
      {showValue && (
        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
          {Number(rating || 0).toFixed(1)}
        </span>
      )}
      {count != null && (
        <span className="text-xs text-slate-400">({formatCompact(count)})</span>
      )}
    </div>
  )
}
