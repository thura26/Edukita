import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  LockKeyhole,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react'
import { toast } from 'sonner'
import Button from '../components/Button'
import Modal from '../components/Modal'
import Avatar from '../components/Avatar'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../contexts/AuthContext'
import { fetchCourseById, fetchEnrollment, purchaseCourse } from '../lib/api'
import { DEMO_PROMO, PAYMENT_METHODS } from '../lib/constants'
import {
  cn,
  discountPercent,
  errorMessage,
  formatPrice,
} from '../lib/utils'

export default function Checkout() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user, profile } = useAuth()

  const [method, setMethod] = useState('kbzpay')
  const [promoInput, setPromoInput] = useState('')
  const [promo, setPromo] = useState(null)
  const [payOpen, setPayOpen] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState(false)
  const [paidAmount, setPaidAmount] = useState(0)

  const courseQuery = useQuery({
    queryKey: ['course-id', courseId],
    queryFn: () => fetchCourseById(courseId),
  })

  const enrollmentQuery = useQuery({
    queryKey: ['enrollment', user?.id, courseId],
    queryFn: () => fetchEnrollment(user.id, courseId),
    enabled: Boolean(user?.id && courseId),
  })

  const course = courseQuery.data
  const alreadyEnrolled = Boolean(enrollmentQuery.data)
  const discount = course ? discountPercent(course.price, course.original_price) : 0
  const discountAmount =
    course && Number(course.original_price) > Number(course.price)
      ? Number(course.original_price) - Number(course.price)
      : 0
  const promoOff = promo ? Math.round((course?.price || 0) * (promo.percent / 100)) : 0
  const total = Math.max(0, (course?.price || 0) - promoOff)

  const selectedMethod = PAYMENT_METHODS.find((item) => item.id === method)

  const applyPromo = () => {
    if (promoInput.trim().toUpperCase() === DEMO_PROMO.code) {
      setPromo(DEMO_PROMO)
      toast.success(`Promo applied — ${DEMO_PROMO.percent}% off`)
    } else {
      setPromo(null)
      toast.error('That promo code is not valid.')
    }
  }

  const handlePay = async () => {
    if (!course) return
    setProcessing(true)
    setPayOpen(true)
    setPaidAmount(total)

    // Small delay so the mock payment feels like a real transaction
    await new Promise((resolve) => setTimeout(resolve, 1200))

    try {
      await purchaseCourse({
        courseId: course.id,
        method,
        amount: total,
      })

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['enrollments', user?.id] }),
        queryClient.invalidateQueries({ queryKey: ['enrollment', user?.id, course.id] }),
        queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] }),
        queryClient.invalidateQueries({ queryKey: ['cart', user?.id] }),
        queryClient.invalidateQueries({ queryKey: ['course', course.slug] }),
        queryClient.invalidateQueries({ queryKey: ['course-id', course.id] }),
        queryClient.invalidateQueries({ queryKey: ['admin'] }),
      ])

      setSuccess(true)
    } catch (error) {
      setPayOpen(false)
      toast.error(errorMessage(error, 'Payment could not be completed.'))
    } finally {
      setProcessing(false)
    }
  }

  const closePayment = () => {
    if (processing) return
    setPayOpen(false)
    if (success) navigate(`/learn/${courseId}`, { replace: true })
  }

  if (courseQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-6 w-32" />
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="skeleton h-80 rounded-3xl" />
          <div className="skeleton h-64 rounded-3xl" />
        </div>
      </div>
    )
  }

  if (courseQuery.error) {
    return <ErrorState error={courseQuery.error} onRetry={courseQuery.refetch} />
  }

  if (!course) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="Course not found"
        description="This course may no longer be available."
        action={
          <Link to="/courses" className="btn btn-primary btn-sm">
            Browse courses
          </Link>
        }
      />
    )
  }

  if (alreadyEnrolled) {
    return (
      <div className="mx-auto max-w-lg py-10">
        <div className="card p-6 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <BadgeCheck className="size-7" />
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            You are already enrolled
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            You already have access to “{course.title}”. Jump back in and keep learning.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={() => navigate(`/learn/${course.id}`)}>
              Continue learning
            </Button>
            <Button variant="outline" onClick={() => navigate(`/courses/${course.slug}`)}>
              View course
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
          <ShieldCheck className="size-3.5" />
          Secure checkout
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Complete your enrollment
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Choose a payment method to start learning today.
            </p>
          </div>

          {/* Billing */}
          <div className="card p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Billing details
            </h2>
            <div className="mt-4 flex items-center gap-3">
              <Avatar
                src={profile?.avatar_url}
                name={profile?.full_name}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {profile?.full_name || 'Learner'}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user?.email}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                {profile?.role === 'admin' ? 'Admin' : 'Student'}
              </span>
            </div>
          </div>

          {/* Payment methods */}
          <div className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Payment method
              </h2>
              <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                Demo payment
              </span>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {PAYMENT_METHODS.map((item) => {
                const active = method === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMethod(item.id)}
                    className={cn(
                      'flex items-start gap-3 rounded-2xl border p-3.5 text-left transition',
                      active
                        ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/15 dark:border-brand-500 dark:bg-brand-500/10'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600'
                    )}
                  >
                    <span
                      className={cn(
                        'grid h-10 w-12 shrink-0 place-items-center rounded-xl text-[11px] font-extrabold',
                        item.tone
                      )}
                    >
                      {item.badge}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {item.name}
                        </span>
                        <span
                          className={cn(
                            'grid size-4 place-items-center rounded-full border',
                            active
                              ? 'border-brand-600 bg-brand-600 text-white'
                              : 'border-slate-300 dark:border-slate-600'
                          )}
                        >
                          {active && <Check className="size-3" strokeWidth={3} />}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                        {item.description}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
              <LockKeyhole className="mt-0.5 size-4 shrink-0" />
              This is a mock checkout for the EduKita demo. No real money will be
              charged and no wallet details are required.
            </div>
          </div>

          {/* Promo */}
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Tag className="size-4 text-brand-500" />
              Promo code
            </h2>
            <div className="mt-3 flex gap-2">
              <input
                value={promoInput}
                onChange={(event) => setPromoInput(event.target.value)}
                placeholder="Enter a code"
                className="input uppercase"
              />
              <Button variant="outline" onClick={applyPromo} className="shrink-0">
                Apply
              </Button>
            </div>
            {promo ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-3.5" />
                {promo.code} applied — you save {formatPrice(promoOff)}
              </p>
            ) : (
              <p className="mt-2 text-[11px] text-slate-400">
                Try <span className="font-bold">EDUKITA10</span> for 10% off.
              </p>
            )}
          </div>
        </div>

        {/* Summary */}
        <aside>
          <div className="space-y-4 lg:sticky lg:top-24">
            <div className="card overflow-hidden">
              <div className="border-b border-slate-100 p-4 dark:border-slate-800">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Order summary
                </h2>
              </div>

              <div className="flex gap-3 p-4">
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  <img
                    src={course.thumbnail_url}
                    alt=""
                    className="size-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm leading-5 font-bold text-slate-900 dark:text-white">
                    {course.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {course.instructor?.name}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {course.lessons_count} lessons · {course.level}
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 p-4 text-sm dark:border-slate-800">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span>{discountAmount > 0 ? 'Original price' : 'Course price'}</span>
                  <span>
                    {formatPrice(
                      discountAmount > 0 ? course.original_price : course.price
                    )}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Course discount ({discount}%)</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                {promo && (
                  <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Promo ({promo.code})</span>
                    <span>-{formatPrice(promoOff)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3 dark:border-slate-700">
                  <span className="font-bold text-slate-900 dark:text-white">Total</span>
                  <span className="text-xl font-extrabold text-brand-700 dark:text-brand-400">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              <div className="p-4 pt-0">
                <Button size="lg" className="w-full" onClick={handlePay}>
                  <CreditCard className="size-4" />
                  Pay {formatPrice(total)}
                </Button>
                <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="size-3.5" />
                  30-day money-back guarantee
                </p>
              </div>
            </div>

            <div className="card p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                <Sparkles className="size-4 text-amber-500" />
                What you get
              </p>
              <ul className="mt-3 space-y-2 text-xs text-slate-500 dark:text-slate-400">
                {[
                  'Lifetime access to all lessons',
                  'Certificate of completion',
                  'Learn on mobile and desktop',
                  'Cancel anytime, keep your access',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {/* Payment modal */}
      <Modal
        open={payOpen}
        onClose={closePayment}
        hideClose
        size="sm"
      >
        {success ? (
          <div className="py-4 text-center">
            <span className="animate-pop mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <CheckCircle2 className="size-9" />
            </span>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
              Payment successful
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              You are now enrolled in “{course.title}”.
            </p>

            <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-left text-xs dark:bg-slate-800/60">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Amount paid</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatPrice(paidAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Method</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {selectedMethod?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Status</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  Paid
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <Button className="w-full" onClick={() => navigate(`/learn/${course.id}`)}>
                Start learning
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/my-classes')}
              >
                Go to My Classes
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
              <Loader2 className="size-8 animate-spin" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
              Processing payment…
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Completing your mock payment of {formatPrice(paidAmount)} via{' '}
              {selectedMethod?.name}.
            </p>
            <p className="mt-4 text-[11px] text-slate-400">
              Please keep this window open for a moment.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
