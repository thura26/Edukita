import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Globe,
  Heart,
  Infinity as InfinityIcon,
  Lock,
  MessageSquare,
  Play,
  PlayCircle,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import Avatar from '../components/Avatar'
import Button from '../components/Button'
import Modal from '../components/Modal'
import RatingStars from '../components/RatingStars'
import Tabs from '../components/Tabs'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../contexts/AuthContext'
import { useStore } from '../contexts/StoreContext'
import {
  fetchCourseBySlug,
  fetchCourseReviews,
  fetchEnrollment,
} from '../lib/api'
import {
  cn,
  discountPercent,
  formatCompact,
  formatDuration,
  formatLessonDuration,
  formatNumber,
  formatPrice,
  isYouTubeUrl,
  timeAgo,
  youTubeEmbedUrl,
} from '../lib/utils'

function MetaItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
          {label}
        </p>
        <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
          {value}
        </p>
      </div>
    </div>
  )
}

function PurchaseCard({
  course,
  enrolled,
  progress,
  inCart,
  saved,
  onEnroll,
  onAddToCart,
  onWishlist,
}) {
  const discount = discountPercent(course.price, course.original_price)

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {formatPrice(course.price)}
        </span>
        {discount > 0 && (
          <>
            <span className="text-sm text-slate-400 line-through">
              {formatPrice(course.original_price)}
            </span>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              {discount}% off
            </span>
          </>
        )}
      </div>

      {enrolled && typeof progress === 'number' && (
        <p className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          You are enrolled · {progress}% complete
        </p>
      )}

      <div className="mt-4 space-y-2.5">
        <Button size="lg" className="w-full" onClick={onEnroll}>
          {enrolled ? (
            <>
              <PlayCircle className="size-4" />
              {progress >= 100 ? 'Review course' : 'Continue learning'}
            </>
          ) : (
            <>
              Enroll now
              <ChevronDown className="size-4 -rotate-90" />
            </>
          )}
        </Button>

        {!enrolled && (
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onAddToCart}>
              <ShoppingCart className="size-4" />
              {inCart ? 'View cart' : 'Add to cart'}
            </Button>
            <Button
              variant="outline"
              className="w-11 shrink-0 px-0"
              onClick={onWishlist}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              <Heart className={cn('size-4', saved && 'fill-rose-500 text-rose-500')} />
            </Button>
          </div>
        )}
      </div>

      <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        {[
          { icon: InfinityIcon, text: 'Full lifetime access' },
          { icon: Award, text: 'Certificate of completion' },
          { icon: Smartphone, text: 'Learn on mobile and desktop' },
          { icon: ShieldCheck, text: '30-day money-back guarantee' },
        ].map((item) => (
          <div key={item.text} className="flex items-center gap-2.5">
            <item.icon className="size-4 text-brand-500" />
            {item.text}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CourseDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const {
    wishlistIds,
    cartIds,
    toggleCourseWishlist,
    addCourseToCart,
  } = useStore()

  const [tab, setTab] = useState('about')
  const [preview, setPreview] = useState(null)

  const courseQuery = useQuery({
    queryKey: ['course', slug],
    queryFn: () => fetchCourseBySlug(slug),
  })
  const course = courseQuery.data

  const reviewsQuery = useQuery({
    queryKey: ['reviews', course?.id],
    queryFn: () => fetchCourseReviews(course.id),
    enabled: Boolean(course?.id),
  })

  const enrollmentQuery = useQuery({
    queryKey: ['enrollment', user?.id, course?.id],
    queryFn: () => fetchEnrollment(user.id, course.id),
    enabled: Boolean(user?.id && course?.id),
  })

  if (courseQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-6 w-36" />
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            <div className="skeleton aspect-video rounded-3xl" />
            <div className="skeleton h-8 w-4/5" />
            <div className="skeleton h-4 w-3/5" />
            <div className="skeleton h-28 rounded-2xl" />
          </div>
          <div className="skeleton h-96 rounded-2xl" />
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
        icon={BookOpen}
        title="Course not found"
        description="This course may have been unpublished or removed."
        action={
          <Link to="/courses" className="btn btn-primary btn-sm">
            Browse courses
          </Link>
        }
      />
    )
  }

  const enrollment = enrollmentQuery.data
  const enrolled = Boolean(enrollment) || isAdmin
  const progress = enrollment?.progress || 0
  const inCart = cartIds.has(course.id)
  const saved = wishlistIds.has(course.id)
  const reviews = reviewsQuery.data || []

  const lessons = (course.sections || []).flatMap((section) => section.lessons || [])
  const totalLessons = lessons.length || course.lessons_count
  const totalSeconds = lessons.reduce(
    (sum, lesson) => sum + (lesson.duration_seconds || 0),
    0
  )
  const totalDuration = totalSeconds
    ? formatDuration(Math.round(totalSeconds / 60))
    : formatDuration(course.duration_minutes)

  const goToCourse = () => navigate(`/learn/${course.id}`)
  const goToCheckout = () => navigate(`/checkout/${course.id}`)

  const handleEnroll = () => {
    if (enrolled) goToCourse()
    else goToCheckout()
  }

  const handleAddToCart = () => {
    if (inCart) navigate('/cart')
    else addCourseToCart(course.id)
  }

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: course.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast.success('Course link copied')
    } catch {
      toast.error('Could not share this course.')
    }
  }

  const openLesson = (lesson) => {
    if (enrolled) {
      navigate(`/learn/${course.id}?lesson=${lesson.id}`)
      return
    }
    if (lesson.is_free_preview && lesson.video_url) {
      setPreview(lesson.video_url)
      return
    }
    toast.info('Enroll in this course to unlock every lesson.')
  }

  const tabs = [
    { id: 'about', label: 'About' },
    { id: 'curriculum', label: 'Curriculum', count: totalLessons },
    { id: 'reviews', label: 'Reviews', count: reviews.length },
  ]

  return (
    <div className="pb-24 lg:pb-0">
      {/* Top bar */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back
        </button>
        <div className="flex items-center gap-1">
          <button type="button" onClick={handleShare} className="icon-btn" aria-label="Share course">
            <Share2 className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => toggleCourseWishlist(course.id)}
            className={cn('icon-btn', saved && 'text-rose-500')}
            aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart className={cn('size-5', saved && 'fill-rose-500')} />
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        <div className="min-w-0">
          {/* Preview */}
          <div className="group relative aspect-video overflow-hidden rounded-3xl bg-slate-900 shadow-soft">
            {course.thumbnail_url && (
              <img
                src={course.thumbnail_url}
                alt={course.title}
                className="size-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.02]"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent" />

            {course.preview_video_url && (
              <button
                type="button"
                onClick={() => setPreview(course.preview_video_url)}
                className="absolute inset-0 grid place-items-center"
                aria-label="Play course preview"
              >
                <span className="grid size-16 place-items-center rounded-full bg-white/95 text-brand-600 shadow-xl transition group-hover:scale-105 sm:size-20">
                  <Play className="ml-1 size-7 fill-brand-600 sm:size-8" />
                </span>
              </button>
            )}

            <span className="absolute bottom-3 left-3 rounded-full bg-slate-950/60 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur">
              {course.preview_video_url ? 'Preview this course' : 'Course overview'}
            </span>
          </div>

          {/* Title block */}
          <div className="mt-5">
            {course.category && (
              <Link
                to={`/courses?category=${course.category.slug}`}
                className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
              >
                {course.category.name}
              </Link>
            )}
            <h1 className="mt-2.5 text-2xl leading-tight font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              {course.title}
            </h1>
            {course.subtitle && (
              <p className="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
                {course.subtitle}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <RatingStars rating={course.rating} count={course.rating_count} size="md" />
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Users className="size-3.5" />
                {formatCompact(course.students_count)} students
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Globe className="size-3.5" />
                {course.language}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <Avatar
                src={course.instructor?.avatar_url}
                name={course.instructor?.name}
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {course.instructor?.name || 'EduKita Instructor'}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {course.instructor?.title || 'Course instructor'}
                </p>
              </div>
            </div>
          </div>

          {/* Meta */}
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
            <MetaItem icon={Clock} label="Duration" value={totalDuration} />
            <MetaItem icon={BookOpen} label="Lessons" value={`${totalLessons} lessons`} />
            <MetaItem icon={Award} label="Certificate" value="Included" />
            <MetaItem icon={BarChart3} label="Level" value={course.level} />
          </div>

          {/* Mobile purchase card */}
          <div className="mt-5 lg:hidden">
            <PurchaseCard
              course={course}
              enrolled={enrolled}
              progress={progress}
              inCart={inCart}
              saved={saved}
              onEnroll={handleEnroll}
              onAddToCart={handleAddToCart}
              onWishlist={() => toggleCourseWishlist(course.id)}
            />
          </div>

          {/* Tabs */}
          <div className="mt-6">
            <Tabs tabs={tabs} value={tab} onChange={setTab} />

            <div className="mt-5">
              {tab === 'about' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="section-title">About this course</h2>
                    <p className="mt-3 text-sm leading-7 whitespace-pre-line text-slate-600 dark:text-slate-300">
                      {course.description ||
                        'This course will help you build practical skills step by step.'}
                    </p>
                  </div>

                  {course.outcomes?.length > 0 && (
                    <div>
                      <h2 className="section-title">What you will learn</h2>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {course.outcomes.map((outcome) => (
                          <div
                            key={outcome}
                            className="flex items-start gap-2.5 rounded-xl bg-white p-3 text-sm text-slate-600 ring-1 ring-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800"
                          >
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                            {outcome}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {course.requirements?.length > 0 && (
                    <div>
                      <h2 className="section-title">Requirements</h2>
                      <ul className="mt-3 space-y-2">
                        {course.requirements.map((requirement) => (
                          <li
                            key={requirement}
                            className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                          >
                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" />
                            {requirement}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {course.instructor && (
                    <div>
                      <h2 className="section-title">Your instructor</h2>
                      <div className="card mt-3 flex flex-col gap-4 p-5 sm:flex-row">
                        <Avatar
                          src={course.instructor.avatar_url}
                          name={course.instructor.name}
                          size="lg"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-white">
                            {course.instructor.name}
                          </p>
                          <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                            {course.instructor.title}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                            {course.instructor.bio ||
                              'An experienced practitioner who loves helping learners grow.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === 'curriculum' && (
                <div className="space-y-3">
                  {(course.sections || []).length === 0 ? (
                    <EmptyState
                      icon={BookOpen}
                      title="Curriculum coming soon"
                      description="The instructor is still preparing the lessons for this course."
                    />
                  ) : (
                    course.sections.map((section, index) => {
                      const sectionMinutes = Math.round(
                        section.lessons.reduce(
                          (sum, lesson) => sum + (lesson.duration_seconds || 0),
                          0
                        ) / 60
                      )
                      return (
                        <details
                          key={section.id}
                          open={index === 0}
                          className="group card overflow-hidden"
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                {section.title}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {section.lessons.length} lessons ·{' '}
                                {formatDuration(sectionMinutes)}
                              </p>
                            </div>
                            <ChevronDown className="size-5 shrink-0 text-slate-400 transition group-open:rotate-180" />
                          </summary>

                          <div className="divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
                            {section.lessons.map((lesson) => (
                              <button
                                key={lesson.id}
                                type="button"
                                onClick={() => openLesson(lesson)}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                              >
                                <span
                                  className={cn(
                                    'grid size-8 shrink-0 place-items-center rounded-lg',
                                    enrolled || lesson.is_free_preview
                                      ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                                      : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                                  )}
                                >
                                  {enrolled || lesson.is_free_preview ? (
                                    <PlayCircle className="size-4" />
                                  ) : (
                                    <Lock className="size-3.5" />
                                  )}
                                </span>
                                <span className="min-w-0 flex-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                                  {lesson.title}
                                </span>
                                {lesson.is_free_preview && !enrolled && (
                                  <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    Preview
                                  </span>
                                )}
                                <span className="text-xs text-slate-400">
                                  {formatLessonDuration(lesson.duration_seconds)}
                                </span>
                              </button>
                            ))}
                          </div>
                        </details>
                      )
                    })
                  )}
                </div>
              )}

              {tab === 'reviews' && (
                <div className="space-y-4">
                  <div className="card flex flex-col items-center gap-5 p-5 sm:flex-row">
                    <div className="text-center">
                      <p className="text-5xl font-extrabold text-slate-900 dark:text-white">
                        {Number(course.rating || 0).toFixed(1)}
                      </p>
                      <RatingStars
                        rating={course.rating}
                        showValue={false}
                        size="lg"
                        className="mt-2 justify-center"
                      />
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        {formatNumber(course.rating_count)} ratings
                      </p>
                    </div>
                    <div className="h-px w-full bg-slate-100 sm:h-20 sm:w-px dark:bg-slate-800" />
                    <div className="flex-1 text-center sm:text-left">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Learners love this course
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {formatCompact(course.students_count)} students have already
                        enrolled. Join them and start learning today.
                      </p>
                    </div>
                  </div>

                  {reviews.length === 0 ? (
                    <EmptyState
                      icon={MessageSquare}
                      title="No written reviews yet"
                      description="Be the first to share your experience after completing the course."
                    />
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((review) => (
                        <div key={review.id} className="card p-4">
                          <div className="flex items-center gap-3">
                            <Avatar name="EduKita learner" size="sm" />
                            <div className="flex-1">
                              <p className="text-sm font-bold text-slate-900 dark:text-white">
                                EduKita learner
                              </p>
                              <p className="text-xs text-slate-400">
                                {timeAgo(review.created_at)}
                              </p>
                            </div>
                            <RatingStars
                              rating={review.rating}
                              showValue={false}
                              size="xs"
                            />
                          </div>
                          {review.comment && (
                            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                              {review.comment}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Desktop purchase card */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <PurchaseCard
              course={course}
              enrolled={enrolled}
              progress={progress}
              inCart={inCart}
              saved={saved}
              onEnroll={handleEnroll}
              onAddToCart={handleAddToCart}
              onWishlist={() => toggleCourseWishlist(course.id)}
            />
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400">
              <ShieldCheck className="size-3.5" />
              Secure checkout · Cancel anytime
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-lg lg:hidden dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              {formatPrice(course.price)}
            </p>
            {discountPercent(course.price, course.original_price) > 0 && (
              <p className="text-[11px] text-slate-400 line-through">
                {formatPrice(course.original_price)}
              </p>
            )}
          </div>
          <Button onClick={handleEnroll} className="min-w-36">
            {enrolled ? 'Continue learning' : 'Enroll now'}
          </Button>
        </div>
      </div>

      {/* Preview modal */}
      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title="Course preview"
        size="xl"
      >
        {preview &&
          (isYouTubeUrl(preview) ? (
            <div className="aspect-video overflow-hidden rounded-2xl bg-black">
              <iframe
                src={youTubeEmbedUrl(preview)}
                title="Course preview"
                className="size-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <video
              src={preview}
              controls
              autoPlay
              className="aspect-video w-full rounded-2xl bg-black"
            >
              Your browser does not support the video tag.
            </video>
          ))}
      </Modal>
    </div>
  )
}
