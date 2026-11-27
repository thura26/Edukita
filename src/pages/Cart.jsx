import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  ShoppingCart,
  Trash2,
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import { ListSkeleton } from '../components/Loaders'
import RatingStars from '../components/RatingStars'
import { useStore } from '../contexts/StoreContext'
import { formatPrice } from '../lib/utils'

export default function Cart() {
  const { cart, cartLoading, removeCourseFromCart } = useStore()
  const items = cart.filter((item) => item.course)
  const total = items.reduce((sum, item) => sum + (item.course?.price || 0), 0)

  return (
    <div>
      <PageHeader
        title="Cart"
        subtitle="Review your courses before enrolling."
        back={false}
      />

      {cartLoading ? (
        <ListSkeleton rows={2} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Add a course to your cart, or enroll directly from a course page."
          action={
            <Link to="/courses" className="btn btn-primary btn-sm">
              Browse courses
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-3">
            {items.map((item) => {
              const course = item.course
              return (
                <div key={item.id} className="card flex gap-3 p-3 sm:gap-4 sm:p-4">
                  <Link
                    to={`/courses/${course.slug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-28 sm:w-36"
                  >
                    <img
                      src={course.thumbnail_url}
                      alt=""
                      className="size-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold tracking-wide text-brand-600 uppercase dark:text-brand-400">
                      {course.category?.name}
                    </p>
                    <Link to={`/courses/${course.slug}`}>
                      <h3 className="mt-0.5 line-clamp-2 text-sm font-bold text-slate-900 hover:text-brand-700 dark:text-white dark:hover:text-brand-300">
                        {course.title}
                      </h3>
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {course.instructor?.name}
                    </p>
                    <div className="mt-1.5">
                      <RatingStars rating={course.rating} count={course.rating_count} />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-brand-700 dark:text-brand-400">
                        {formatPrice(course.price)}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => removeCourseFromCart(course.id)}
                          className="icon-btn size-8 text-slate-400 hover:text-rose-500"
                          aria-label="Remove from cart"
                        >
                          <Trash2 className="size-4" />
                        </button>
                        <Button
                          as={Link}
                          to={`/checkout/${course.id}`}
                          size="sm"
                        >
                          Checkout
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <aside>
            <div className="space-y-4 lg:sticky lg:top-24">
              <div className="card p-5">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Order summary
                </h2>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>
                      {items.length} {items.length === 1 ? 'course' : 'courses'}
                    </span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 dark:border-slate-700">
                    <span className="font-bold text-slate-900 dark:text-white">Total</span>
                    <span className="text-xl font-extrabold text-brand-700 dark:text-brand-400">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>

                {items.length === 1 ? (
                  <Button
                    as={Link}
                    to={`/checkout/${items[0].course_id}`}
                    size="lg"
                    className="mt-4 w-full"
                  >
                    Proceed to checkout
                    <ArrowRight className="size-4" />
                  </Button>
                ) : (
                  <p className="mt-4 rounded-xl bg-slate-50 p-3 text-center text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    Choose a course above to check out. Each enrollment is processed
                    separately.
                  </p>
                )}

                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="size-3.5" />
                  Secure mock checkout · No real payment
                </p>
              </div>

              <div className="card p-4">
                <p className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="size-4 text-emerald-500" />
                  Included with every course
                </p>
                <ul className="mt-3 space-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <li>Lifetime access</li>
                  <li>Certificate of completion</li>
                  <li>30-day money-back guarantee</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
