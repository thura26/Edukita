import { useMemo } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Lock,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import Button from '../components/Button'
import ProgressBar from '../components/ProgressBar'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { useAuth } from '../contexts/AuthContext'
import {
  fetchCompletedLessonIds,
  fetchCourseCurriculum,
  fetchEnrollment,
  setLessonCompleted,
} from '../lib/api'
import {
  cn,
  errorMessage,
  formatDuration,
  formatLessonDuration,
  formatPrice,
  isYouTubeUrl,
  youTubeEmbedUrl,
} from '../lib/utils'

export default function Learn() {
  const { courseId } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user, isAdmin } = useAuth()

  const lessonParam = params.get('lesson')

  const courseQuery = useQuery({
    queryKey: ['learn-course', courseId],
    queryFn: () => fetchCourseCurriculum(courseId),
  })

  const enrollmentQuery = useQuery({
    queryKey: ['enrollment', user?.id, courseId],
    queryFn: () => fetchEnrollment(user.id, courseId),
    enabled: Boolean(user?.id && courseId),
  })

  const completedQuery = useQuery({
    queryKey: ['completed-lessons', user?.id, courseId],
    queryFn: () => fetchCompletedLessonIds(user.id, courseId),
    enabled: Boolean(user?.id && courseId),
  })

  const mutation = useMutation({
    mutationFn: ({ lessonId, completed }) =>
      setLessonCompleted({
        userId: user.id,
        lessonId,
        courseId,
        completed,
      }),
    onSuccess: async (progressValue, variables) => {
      queryClient.setQueryData(
        ['completed-lessons', user.id, courseId],
        (old = []) => {
          if (variables.completed) {
            return Array.from(new Set([...old, variables.lessonId]))
          }
          return old.filter((id) => id !== variables.lessonId)
        }
      )

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['completed-lessons', user.id, courseId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['enrollment', user.id, courseId],
        }),
        queryClient.invalidateQueries({ queryKey: ['enrollments', user.id] }),
        queryClient.invalidateQueries({ queryKey: ['certificates', user.id] }),
      ])

      if (progressValue >= 100) {
        toast.success('Course complete! Your certificate is ready. 🎉')
      } else {
        toast.success(
          variables.completed ? 'Lesson completed' : 'Lesson marked as incomplete'
        )
      }
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const course = courseQuery.data
  const enrollment = enrollmentQuery.data
  const enrolled = Boolean(enrollment) || isAdmin

  const sections = useMemo(() => course?.sections || [], [course])
  const lessons = useMemo(
    () => sections.flatMap((section) => section.lessons || []),
    [sections]
  )
  const completedSet = useMemo(
    () => new Set(completedQuery.data || []),
    [completedQuery.data]
  )

  const progress = lessons.length
    ? Math.round((completedSet.size / lessons.length) * 100)
    : 0

  const currentLesson =
    lessons.find((lesson) => lesson.id === lessonParam) ||
    lessons.find((lesson) => !completedSet.has(lesson.id)) ||
    lessons[0]

  const currentIndex = lessons.findIndex((lesson) => lesson.id === currentLesson?.id)
  const nextLesson = lessons[currentIndex + 1]
  const previousLesson = lessons[currentIndex - 1]
  const currentSection = sections.find((section) =>
    section.lessons?.some((lesson) => lesson.id === currentLesson?.id)
  )
  const isCompleted = currentLesson ? completedSet.has(currentLesson.id) : false

  const selectLesson = (lesson) => {
    if (!lesson) return
    const nextParams = new URLSearchParams(params)
    nextParams.set('lesson', lesson.id)
    setParams(nextParams, { replace: true })
    if (window.innerWidth < 1024) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleComplete = () => {
    if (!currentLesson) return
    mutation.mutate({
      lessonId: currentLesson.id,
      completed: !isCompleted,
    })
  }

  if (courseQuery.isLoading || (enrollmentQuery.isLoading && !isAdmin)) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-6 w-36" />
        <div className="skeleton h-10 w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            <div className="skeleton aspect-video rounded-3xl" />
            <div className="skeleton h-32 rounded-2xl" />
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
        description="This course may have been removed or unpublished."
        action={
          <Link to="/my-classes" className="btn btn-primary btn-sm">
            Back to My Classes
          </Link>
        }
      />
    )
  }

  if (!enrolled) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <div className="card p-6 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
            <Lock className="size-7" />
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            Enroll to start learning
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            You need access to “{course.title}” before you can watch the lessons.
          </p>
          <p className="mt-3 text-lg font-extrabold text-brand-700 dark:text-brand-400">
            {formatPrice(course.price)}
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={() => navigate(`/checkout/${course.id}`)}>
              Enroll now
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate(`/courses/${course.slug}`)}
            >
              View course details
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (lessons.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No lessons yet"
        description="The instructor is still preparing this course."
        action={
          <Link to="/my-classes" className="btn btn-secondary btn-sm">
            Back to My Classes
          </Link>
        }
      />
    )
  }

  const lessonDone = currentLesson ? completedSet.has(currentLesson.id) : false

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          to="/my-classes"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-4" />
          My Classes
        </Link>
        <Link
          to={`/courses/${course.slug}`}
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
        >
          Course details
        </Link>
      </div>

      {/* Course progress header */}
      <div className="card mb-5 p-4">
        <div className="flex items-center gap-3">
          <div className="size-11 shrink-0 overflow-hidden rounded-xl bg-slate-100">
            <img
              src={course.thumbnail_url}
              alt=""
              className="size-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 text-sm font-bold text-slate-900 dark:text-white">
              {course.title}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {completedSet.size} of {lessons.length} lessons complete
            </p>
          </div>
          <span className="text-sm font-extrabold text-brand-600 dark:text-brand-400">
            {progress}%
          </span>
        </div>
        <ProgressBar value={progress} className="mt-3" />

        {progress >= 100 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10">
            <p className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <Award className="size-4" />
              Course complete — your certificate is ready!
            </p>
            <Link
              to={`/certificate/${course.id}`}
              className="btn btn-sm bg-emerald-600 text-white hover:bg-emerald-700"
            >
              View certificate
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          {/* Video */}
          <div className="relative aspect-video overflow-hidden rounded-3xl bg-slate-950 shadow-soft">
            {currentLesson?.video_url ? (
              isYouTubeUrl(currentLesson.video_url) ? (
                <iframe
                  key={currentLesson.id}
                  src={youTubeEmbedUrl(currentLesson.video_url)}
                  title={currentLesson.title}
                  className="size-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  key={currentLesson.id}
                  src={currentLesson.video_url}
                  poster={course.thumbnail_url}
                  controls
                  className="size-full bg-black object-contain"
                >
                  Your browser does not support the video tag.
                </video>
              )
            ) : (
              <div className="grid size-full place-items-center text-center text-white/70">
                <div>
                  <PlayCircle className="mx-auto size-12" />
                  <p className="mt-2 text-sm">Video coming soon</p>
                </div>
              </div>
            )}
          </div>

          {/* Lesson info */}
          <div className="card mt-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-[0.16em] text-brand-600 uppercase dark:text-brand-400">
                  {currentSection?.title}
                </p>
                <h1 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
                  {currentLesson?.title}
                </h1>
                <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Lesson {currentIndex + 1} of {lessons.length}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" />
                    {formatLessonDuration(currentLesson?.duration_seconds)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="size-3.5" />
                    Lifetime access
                  </span>
                </p>
              </div>

              <Button
                variant={lessonDone ? 'outline' : 'primary'}
                onClick={toggleComplete}
                disabled={mutation.isPending}
              >
                {lessonDone ? (
                  <>
                    <RotateCcw className="size-4" />
                    Mark incomplete
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="size-4" />
                    Mark complete
                  </>
                )}
              </Button>
            </div>

            <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Watch the lesson, follow along with the exercises, then mark it complete
              to update your progress. Completed lessons count towards your certificate.
            </p>

            <div className="mt-4 flex items-center justify-between gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={!previousLesson}
                onClick={() => selectLesson(previousLesson)}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!nextLesson}
                onClick={() => selectLesson(nextLesson)}
              >
                Next lesson
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Curriculum sidebar */}
        <aside>
          <div className="card overflow-hidden lg:sticky lg:top-24">
            <div className="border-b border-slate-100 p-4 dark:border-slate-800">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Course content
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {sections.length} sections · {lessons.length} lessons ·{' '}
                {formatDuration(Math.round(course.duration_minutes))}
              </p>
            </div>

            <div className="max-h-[65vh] overflow-y-auto">
              {sections.map((section) => (
                <div key={section.id}>
                  <p className="sticky top-0 z-10 bg-slate-50 px-4 py-2 text-[10px] font-bold tracking-wide text-slate-500 uppercase dark:bg-slate-800/80 dark:text-slate-400">
                    {section.title}
                  </p>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {section.lessons.map((lesson) => {
                      const done = completedSet.has(lesson.id)
                      const active = lesson.id === currentLesson?.id
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => selectLesson(lesson)}
                          className={cn(
                            'flex w-full items-center gap-2.5 px-4 py-3 text-left transition',
                            active
                              ? 'bg-brand-50 dark:bg-brand-500/10'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          )}
                        >
                          {done ? (
                            <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                          ) : (
                            <Circle
                              className={cn(
                                'size-4 shrink-0',
                                active
                                  ? 'text-brand-500'
                                  : 'text-slate-300 dark:text-slate-600'
                              )}
                            />
                          )}
                          <span
                            className={cn(
                              'min-w-0 flex-1 text-xs leading-snug font-medium',
                              active
                                ? 'text-brand-700 dark:text-brand-300'
                                : 'text-slate-600 dark:text-slate-300'
                            )}
                          >
                            {lesson.title}
                          </span>
                          <span className="shrink-0 text-[10px] text-slate-400">
                            {formatLessonDuration(lesson.duration_seconds)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
