import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import { cn } from '../lib/utils'

export default function Logo({
  to = '/home',
  compact = false,
  light = false,
  className,
}) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="relative grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/25">
        <GraduationCap className="size-5" strokeWidth={2.4} />
        <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-950" />
      </span>
      <span className="leading-tight">
        <span
          className={cn(
            'block text-lg font-extrabold tracking-tight',
            light ? 'text-white' : 'text-slate-900 dark:text-white'
          )}
        >
          EduKita
        </span>
        {!compact && (
          <span
            className={cn(
              'block text-[10px] font-semibold tracking-[0.16em] uppercase',
              light ? 'text-white/70' : 'text-slate-400 dark:text-slate-500'
            )}
          >
            Better Learning
          </span>
        )}
      </span>
    </Link>
  )
}
