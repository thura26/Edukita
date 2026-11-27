import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  PlayCircle,
  Trophy,
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Tabs from '../components/Tabs'
import ProgressBar from '../components/ProgressBar'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { ListSkeleton } from '../components/Loaders'
import StatCard from '../components/StatCard'
import { useAuth } from '../contexts/AuthContext'
import { fetchCertificates, fetchEnrollments } from '../lib/api'
import { formatDate } from '../lib/utils'

function EnrollmentCard({ enrollment }) {
  const course = enrollment.course
  if (!course) return null
  const completed = enrollment.progress >= 100

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-4 p-3 sm:flex-row sm:items-center sm:p-4">
        <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-24 sm:w-36">
          <img
            src={course.thumbnail_url}
            alt=""
            className="size-full object-cover"
            loading="lazy"
          />
          <span className="absolute inset-0 grid place-items-center bg-slate-950/20">
            <PlayCircle className="size-8 text-white/90 drop-shadow" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {course.category && (
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                {course.category.name}
              </span>
            )}
            {completed && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                <CheckCircle2 className="size-3" />
                Completed
              </span>
            )}
          </div>
          <h3 className="mt-1.5 line-clamp-2 text-sm font-bold text-slate-900 dark:text-white">
            {course.title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {course.instructor?.name} · {course.lessons_count} lessons
          </p>

          <div className="mt-3 flex items-center gap-3">
            <ProgressBar value={enrollment.progress} size="sm" className="flex-1" />
            <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
              {enrollment.progress}%
            </span>
          </div>
        </div>

        <div className="flex shrink-0 gap-2 sm:flex-col">
          <Link
            to={`/learn/${course.id}`}
            className="btn btn-primary btn-sm flex-1 sm:flex-none"
          >
            {completed ? 'Review' : 'Continue'}
          </Link>
          {completed && (
            <Link
              to={`/certificate/${course.id}`}
              className="btn btn-outline btn-sm flex-1 sm:flex-none"
            >
              <Award className="size-3.5" />
              Certificate
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

function CertificateRow({ certificate }) {
  return (
    <div className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
        <Trophy className="size-7" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-slate-900 dark:text-white">
          {certificate.course?.title}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Issued {formatDate(certificate.issued_at)} · {certificate.certificate_no}
        </p>
      </div>
      <div className="flex gap-2">
        <Link
          to={`/certificate/${certificate.course_id}`}
          className="btn btn-outline btn-sm flex-1 sm:flex-none"
        >
          <Download className="size-3.5" />
          Download
        </Link>
      </div>
    </div>
  )
}

export default function MyClasses() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'in-progress'

  const enrollmentsQuery = useQuery({
    queryKey: ['enrollments', user?.id],
    queryFn: () => fetchEnrollments(user.id),
    enabled: Boolean(user?.id),
  })

  const certificatesQuery = useQuery({
    queryKey: ['certificates', user?.id],
    queryFn: () => fetchCertificates(user.id),
    enabled: Boolean(user?.id),
  })

  const enrollments = enrollmentsQuery.data || []
  const certificates = certificatesQuery.data || []

  const inProgress = useMemo(
    () => enrollments.filter((item) => item.progress < 100 && item.course),
    [enrollments]
  )
  const completed = useMemo(
    () => enrollments.filter((item) => item.progress >= 100 && item.course),
    [enrollments]
  )

  const tabs = [
    { id: 'in-progress', label: 'In progress', count: inProgress.length },
    { id: 'completed', label: 'Completed', count: completed.length },
    { id: 'certificates', label: 'Certificates', count: certificates.length },
  ]

  const setTab = (next) => {
    const nextParams = new URLSearchParams(params)
    if (next === 'in-progress') nextParams.delete('tab')
    else nextParams.set('tab', next)
    setParams(nextParams, { replace: true })
  }

  const loading = enrollmentsQuery.isLoading || certificatesQuery.isLoading
  const error = enrollmentsQuery.error || certificatesQuery.error

  return (
    <div>
      <PageHeader
        title="My Classes"
        subtitle="Your enrolled courses, progress and certificates."
        back={false}
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={BookOpen}
          label="Enrolled"
          value={enrollments.length}
          tone="brand"
        />
        <StatCard
          icon={PlayCircle}
          label="In progress"
          value={inProgress.length}
          tone="amber"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={completed.length}
          tone="emerald"
        />
        <StatCard
          icon={Award}
          label="Certificates"
          value={certificates.length}
          tone="violet"
        />
      </div>

      <Tabs tabs={tabs} value={tab} onChange={setTab} className="mb-5" />

      {loading ? (
        <ListSkeleton rows={3} />
      ) : error ? (
        <ErrorState
          error={error}
          onRetry={() => {
            enrollmentsQuery.refetch()
            certificatesQuery.refetch()
          }}
        />
      ) : tab === 'certificates' ? (
        certificates.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="No certificates yet"
            description="Complete every lesson in a course to earn a verifiable certificate."
            action={
              <Link to="/courses" className="btn btn-primary btn-sm">
                Find a course
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {certificates.map((certificate) => (
              <CertificateRow key={certificate.id} certificate={certificate} />
            ))}
          </div>
        )
      ) : tab === 'completed' ? (
        completed.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="Nothing completed yet"
            description="Keep going — your completed courses will appear here."
            action={
              <Link to="/my-classes" className="btn btn-secondary btn-sm">
                Back to in progress
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {completed.map((enrollment) => (
              <EnrollmentCard key={enrollment.id} enrollment={enrollment} />
            ))}
          </div>
        )
      ) : inProgress.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses in progress"
          description="Enroll in a course and it will show up here with your progress."
          action={
            <Link to="/courses" className="btn btn-primary btn-sm">
              Browse courses
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {inProgress.map((enrollment) => (
            <EnrollmentCard key={enrollment.id} enrollment={enrollment} />
          ))}
        </div>
      )}
    </div>
  )
}
