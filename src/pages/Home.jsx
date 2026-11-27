import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronRight,
  Clock,
  Flame,
  PlayCircle,
  Sparkles,
  Users,
} from 'lucide-react'
import SearchInput from '../components/SearchInput'
import CategoryIcon from '../components/CategoryIcon'
import CourseCard from '../components/CourseCard'
import ProgressBar from '../components/ProgressBar'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { CourseGridSkeleton } from '../components/Loaders'
import { useAuth } from '../contexts/AuthContext'
import { fetchCategories, fetchCourses, fetchEnrollments } from '../lib/api'
import { cn } from '../lib/utils'

function ContinueCard({ enrollment }) {
  const course = enrollment.course
  if (!course) return null

  return (
    <Link
      to={`/learn/${course.id}`}
      className="card card-hover flex min-w-[270px] max-w-[320px] gap-3 p-3"
    >
      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
        <img
          src={course.thumbnail_url}
          alt=""
          className="size-full object-cover"
          loading="lazy"
        />
        <span className="absolute inset-0 grid place-items-center bg-slate-950/25">
          <PlayCircle className="size-7 text-white drop-shadow" />
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm leading-5 font-bold text-slate-900 dark:text-white">
          {course.title}
        </p>
        <ProgressBar value={enrollment.progress} size="sm" className="mt-2.5" />
        <p className="mt-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          {enrollment.progress}% complete
        </p>
      </div>
    </Link>
  )
}

export default function Home() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const firstName = profile?.full_name?.split(' ')[0] || 'Learner'

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

  const coursesQuery = useQuery({
    queryKey: ['courses', { page: 'home' }],
    queryFn: () => fetchCourses({ sort: 'popular', limit: 8 }),
  })

  const enrollmentsQuery = useQuery({
    queryKey: ['enrollments', user?.id],
    queryFn: () => fetchEnrollments(user.id),
    enabled: Boolean(user?.id),
  })

  const courses = coursesQuery.data || []
  const categories = categoriesQuery.data || []
  const inProgress = (enrollmentsQuery.data || []).filter(
    (enrollment) => enrollment.progress < 100 && enrollment.course
  )

  const submitSearch = (value) => {
    navigate(`/courses${value.trim() ? `?q=${encodeURIComponent(value.trim())}` : ''}`)
  }

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <section className="animate-fade-up">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-brand-600 dark:text-brand-400">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Hello, {firstName} <span className="inline-block">👋</span>
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Welcome back! Ready to learn something new today?
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 sm:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <Flame className="size-4 text-orange-500" />
            Keep your learning streak alive
          </div>
        </div>

        <SearchInput
          value={search}
          onChange={setSearch}
          onSubmit={submitSearch}
          placeholder="Search courses, mentors or topics…"
          className="mt-5"
        />
      </section>

      {/* Promo banner */}
      <section className="animate-fade-up relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-float sm:p-8">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="absolute -top-16 -right-10 size-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center gap-6">
          <div className="max-w-lg flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold tracking-wide uppercase ring-1 ring-white/20 backdrop-blur">
              <Sparkles className="size-3 text-amber-300" />
              Limited time offer
            </span>
            <h2 className="mt-3 text-2xl leading-tight font-extrabold text-balance sm:text-3xl">
              Learn without limits. Save 33% this week.
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/75">
              Build in-demand skills with expert-led courses in design, code, marketing
              and more. Your future self will thank you.
            </p>
            <Link
              to="/courses"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-50 active:scale-[0.98]"
            >
              Explore courses
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="relative hidden shrink-0 sm:block">
            <div className="absolute -inset-3 rounded-3xl bg-white/10 blur" />
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=640&q=80"
              alt=""
              className="relative h-40 w-56 rounded-2xl object-cover shadow-xl lg:h-44 lg:w-64"
            />
            <div className="absolute -bottom-3 -left-4 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow-lg">
              <Award className="size-4 text-amber-500" />
              Certificate included
            </div>
          </div>
        </div>
      </section>

      {/* Continue learning */}
      {inProgress.length > 0 && (
        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="section-title">Continue learning</h2>
              <p className="section-subtitle">Pick up right where you left off.</p>
            </div>
            <Link
              to="/my-classes"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              My classes
              <ChevronRight className="size-4" />
            </Link>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            {inProgress.slice(0, 4).map((enrollment) => (
              <ContinueCard key={enrollment.id} enrollment={enrollment} />
            ))}
          </div>
        </section>
      )}

      {/* Categories */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="section-title">Browse by category</h2>
            <p className="section-subtitle">Find the right path for your goals.</p>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            See all
            <ChevronRight className="size-4" />
          </Link>
        </div>

        {categoriesQuery.isLoading ? (
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="skeleton h-24 w-24 shrink-0 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/courses?category=${category.slug}`}
                className="group flex w-[92px] shrink-0 flex-col items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-2 py-3 text-center transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-800"
              >
                <CategoryIcon icon={category.icon} color={category.color} size="md" />
                <span className="line-clamp-1 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Recommended */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="section-title">Recommended for you</h2>
            <p className="section-subtitle">Hand-picked courses to grow your skills.</p>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            See all
            <ChevronRight className="size-4" />
          </Link>
        </div>

        {coursesQuery.isLoading ? (
          <CourseGridSkeleton count={4} />
        ) : coursesQuery.error ? (
          <ErrorState error={coursesQuery.error} onRetry={coursesQuery.refetch} />
        ) : courses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses yet"
            description="Run the seed file to add sample courses, or add your first course from the admin panel."
            action={
              <Link to="/courses" className="btn btn-primary btn-sm">
                Explore courses
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {courses.slice(0, 8).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* Trust strip */}
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: PlayCircle,
            title: 'Learn at your pace',
            text: 'Lifetime access to every lesson you enroll in.',
          },
          {
            icon: Users,
            title: 'Expert instructors',
            text: 'Learn from people who do the work every day.',
          },
          {
            icon: Award,
            title: 'Certificates that count',
            text: 'Share verifiable proof of your new skills.',
          },
        ].map((item) => (
          <div key={item.title} className="card flex items-start gap-3 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
              <item.icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {item.text}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Popular footer strip */}
      {courses.length > 0 && (
        <section className="card flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              <Clock className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Not sure where to start?
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Take a look at our most popular courses this week.
              </p>
            </div>
          </div>
          <Link to="/courses?filter=popular" className={cn('btn btn-secondary btn-sm')}>
            View popular
            <ArrowRight className="size-3.5" />
          </Link>
        </section>
      )}
    </div>
  )
}
