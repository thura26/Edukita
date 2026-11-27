import { Link } from 'react-router-dom'
import { Clock, Heart } from 'lucide-react'
import RatingStars from './RatingStars'
import { useStore } from '../contexts/StoreContext'
import {
  cn,
  discountPercent,
  formatDuration,
  formatPrice,
} from '../lib/utils'

export default function CourseCard({ course, className }) {
  const { wishlistIds, toggleCourseWishlist } = useStore()
  const saved = wishlistIds.has(course.id)
  const discount = discountPercent(course.price, course.original_price)

  return (
    <article
      className={cn(
        'group card card-hover relative overflow-hidden',
        className
      )}
    >
      <Link to={`/courses/${course.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-brand-100 to-brand-50 dark:from-slate-800 dark:to-slate-900">
          {course.thumbnail_url && (
            <img
              src={course.thumbnail_url}
              alt={course.title}
              loading="lazy"
              className="size-full object-cover transition duration-500 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/55 to-transparent" />
          {course.category && (
            <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold tracking-wide text-slate-700 uppercase shadow-sm backdrop-blur dark:bg-slate-900/90 dark:text-slate-200">
              {course.category.name}
            </span>
          )}
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-slate-950/60 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">
            <Clock className="size-3" />
            {formatDuration(course.duration_minutes)}
          </span>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggleCourseWishlist(course.id)}
        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        className={cn(
          'absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-white/95 text-slate-500 shadow-sm backdrop-blur transition hover:scale-105 hover:text-rose-500 dark:bg-slate-900/90',
          saved && 'text-rose-500'
        )}
      >
        <Heart className={cn('size-4', saved && 'fill-rose-500')} />
      </button>

      <div className="p-4">
        <Link to={`/courses/${course.slug}`}>
          <h3 className="line-clamp-2 min-h-10 text-sm leading-5 font-bold text-slate-900 transition group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
            {course.title}
          </h3>
        </Link>
        <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
          {course.instructor?.name || 'EduKita Instructor'}
        </p>

        <div className="mt-2.5">
          <RatingStars rating={course.rating} count={course.rating_count} />
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-extrabold text-brand-700 dark:text-brand-400">
            {formatPrice(course.price)}
          </span>
          {discount > 0 && (
            <>
              <span className="text-[11px] text-slate-400 line-through">
                {formatPrice(course.original_price)}
              </span>
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                {discount}% off
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
