import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { cn } from '../lib/utils'

export default function PageHeader({
  title,
  subtitle,
  actions,
  back = true,
  backTo,
  className,
}) {
  const navigate = useNavigate()

  return (
    <div className={cn('mb-6 flex items-start gap-3', className)}>
      {back && (
        <button
          type="button"
          onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
          className="icon-btn -ml-1.5 mt-0.5 shrink-0"
          aria-label="Go back"
        >
          <ArrowLeft className="size-5" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
