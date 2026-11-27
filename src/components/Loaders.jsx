import { Loader2 } from 'lucide-react'
import Logo from './Logo'
import { cn } from '../lib/utils'

export function Spinner({ className }) {
  return <Loader2 className={cn('size-5 animate-spin', className)} />
}

export default function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col items-center gap-4">
        <Logo to="/home" />
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
          <Spinner className="size-4 text-brand-600" />
          {label}
        </div>
      </div>
    </div>
  )
}

export function CourseCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[16/10] rounded-none" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton h-3 w-2/5" />
        <div className="skeleton h-3 w-3/5" />
        <div className="skeleton h-5 w-1/2" />
      </div>
    </div>
  )
}

export function CourseGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <CourseCardSkeleton key={index} />
      ))}
    </div>
  )
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="card flex items-center gap-4 p-4">
          <div className="skeleton size-12 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3.5 w-3/5" />
            <div className="skeleton h-3 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="page-container space-y-6">
      <div className="skeleton h-7 w-48" />
      <div className="skeleton h-40 w-full rounded-3xl" />
      <CourseGridSkeleton count={4} />
    </div>
  )
}
