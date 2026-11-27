import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  BookOpen,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Video,
} from 'lucide-react'
import { toast } from 'sonner'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import ErrorState from '../../components/ErrorState'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../contexts/AuthContext'
import {
  createCourse,
  createLesson,
  createSection,
  deleteLesson,
  deleteSection,
  fetchAdminCourse,
  fetchCategories,
  fetchInstructors,
  updateCourse,
  updateLesson,
  updateSection,
} from '../../lib/api'
import { COURSE_LEVELS } from '../../lib/constants'
import {
  cn,
  errorMessage,
  formatLessonDuration,
  slugify,
} from '../../lib/utils'

const emptyForm = {
  title: '',
  slug: '',
  subtitle: '',
  description: '',
  outcomes: '',
  requirements: '',
  thumbnail_url: '',
  preview_video_url: '',
  price: 50000,
  original_price: 75000,
  level: 'Beginner',
  language: 'English',
  duration_minutes: 600,
  category_id: '',
  instructor_id: '',
  is_published: true,
}

const emptyLesson = {
  title: '',
  video_url: '',
  duration_seconds: 600,
  is_free_preview: false,
}

export default function AdminCourseForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { isAdmin } = useAuth()

  const [form, setForm] = useState(emptyForm)
  const initialized = useRef(false)

  const [sectionModal, setSectionModal] = useState({
    open: false,
    section: null,
    title: '',
  })
  const [lessonModal, setLessonModal] = useState({
    open: false,
    section: null,
    lesson: null,
    values: emptyLesson,
  })
  const [deleteSectionTarget, setDeleteSectionTarget] = useState(null)
  const [deleteLessonTarget, setDeleteLessonTarget] = useState(null)

  const courseQuery = useQuery({
    queryKey: ['admin', 'course', id],
    queryFn: () => fetchAdminCourse(id),
    enabled: Boolean(id),
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

  const instructorsQuery = useQuery({
    queryKey: ['instructors'],
    queryFn: fetchInstructors,
  })

  const course = courseQuery.data
  const categories = useMemo(
    () => categoriesQuery.data || [],
    [categoriesQuery.data]
  )
  const instructors = useMemo(
    () => instructorsQuery.data || [],
    [instructorsQuery.data]
  )
  const sections = course?.sections || []
  const totalLessons = sections.reduce(
    (sum, section) => sum + (section.lessons?.length || 0),
    0
  )

  useEffect(() => {
    initialized.current = false
  }, [id])

  useEffect(() => {
    if (!id || !course || initialized.current) return
    setForm({
      title: course.title || '',
      slug: course.slug || '',
      subtitle: course.subtitle || '',
      description: course.description || '',
      outcomes: (course.outcomes || []).join('\n'),
      requirements: (course.requirements || []).join('\n'),
      thumbnail_url: course.thumbnail_url || '',
      preview_video_url: course.preview_video_url || '',
      price: course.price ?? 50000,
      original_price: course.original_price ?? 75000,
      level: course.level || 'Beginner',
      language: course.language || 'English',
      duration_minutes: course.duration_minutes ?? 600,
      category_id: course.category_id || '',
      instructor_id: course.instructor_id || '',
      is_published: course.is_published ?? true,
    })
    initialized.current = true
  }, [id, course])

  useEffect(() => {
    if (!isNew) return
    setForm((current) => {
      const categoryId = current.category_id || categories[0]?.id || ''
      const instructorId = current.instructor_id || instructors[0]?.id || ''
      if (
        categoryId === current.category_id &&
        instructorId === current.instructor_id
      ) {
        return current
      }
      return {
        ...current,
        category_id: categoryId,
        instructor_id: instructorId,
      }
    })
  }, [isNew, categories, instructors])

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const invalidateLists = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
    queryClient.invalidateQueries({ queryKey: ['courses'] })
  }

  const invalidateCourse = () =>
    queryClient.invalidateQueries({ queryKey: ['admin', 'course', id] })

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      isNew ? createCourse(payload) : updateCourse(id, payload),
    onSuccess: async (data) => {
      await invalidateLists()
      toast.success(isNew ? 'Course created — now add your curriculum.' : 'Course saved')
      if (isNew) {
        navigate(`/admin/courses/${data.id}/edit`, { replace: true })
      } else {
        await invalidateCourse()
      }
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const handleSubmit = (event) => {
    event.preventDefault()
    const payload = {
      title: form.title.trim(),
      slug: slugify(form.slug || form.title),
      subtitle: form.subtitle.trim() || null,
      description: form.description.trim() || null,
      outcomes: form.outcomes
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      requirements: form.requirements
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      thumbnail_url: form.thumbnail_url.trim() || null,
      preview_video_url: form.preview_video_url.trim() || null,
      price: Number(form.price) || 0,
      original_price: form.original_price ? Number(form.original_price) : null,
      level: form.level,
      language: form.language.trim() || 'English',
      duration_minutes: Number(form.duration_minutes) || 0,
      category_id: form.category_id || null,
      instructor_id: form.instructor_id || null,
      is_published: form.is_published,
    }

    if (!payload.title) {
      toast.error('Please add a course title.')
      return
    }
    if (!payload.slug) {
      toast.error('Please add a course slug.')
      return
    }
    saveMutation.mutate(payload)
  }

  /* Curriculum mutations */
  const sectionMutation = useMutation({
    mutationFn: ({ section, title }) =>
      section
        ? updateSection(section.id, { title })
        : createSection(id, title, sections.length),
    onSuccess: async (_, variables) => {
      await invalidateCourse()
      await invalidateLists()
      setSectionModal({ open: false, section: null, title: '' })
      toast.success(variables.section ? 'Section updated' : 'Section added')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const deleteSectionMutation = useMutation({
    mutationFn: (sectionId) => deleteSection(sectionId),
    onSuccess: async () => {
      await invalidateCourse()
      await invalidateLists()
      setDeleteSectionTarget(null)
      toast.success('Section deleted')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const lessonMutation = useMutation({
    mutationFn: ({ lesson, section, values }) => {
      const payload = {
        title: values.title.trim(),
        video_url: values.video_url.trim() || null,
        duration_seconds: Number(values.duration_seconds) || 0,
        is_free_preview: values.is_free_preview,
      }
      if (lesson) return updateLesson(lesson.id, payload)
      return createLesson({
        ...payload,
        course_id: id,
        section_id: section.id,
        position: section.lessons?.length || 0,
      })
    },
    onSuccess: async (_, variables) => {
      await invalidateCourse()
      await invalidateLists()
      setLessonModal({
        open: false,
        section: null,
        lesson: null,
        values: emptyLesson,
      })
      toast.success(variables.lesson ? 'Lesson updated' : 'Lesson added')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const deleteLessonMutation = useMutation({
    mutationFn: (lessonId) => deleteLesson(lessonId),
    onSuccess: async () => {
      await invalidateCourse()
      await invalidateLists()
      setDeleteLessonTarget(null)
      toast.success('Lesson deleted')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const openSectionModal = (section = null) =>
    setSectionModal({ open: true, section, title: section?.title || '' })

  const openLessonModal = (section, lesson = null) =>
    setLessonModal({
      open: true,
      section,
      lesson,
      values: lesson
        ? {
            title: lesson.title || '',
            video_url: lesson.video_url || '',
            duration_seconds: lesson.duration_seconds || 600,
            is_free_preview: lesson.is_free_preview || false,
          }
        : emptyLesson,
    })

  if (!isAdmin) return null

  if (!isNew && courseQuery.isLoading) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-10 w-56" />
        <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <div className="skeleton h-[520px] rounded-2xl" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!isNew && courseQuery.error) {
    return <ErrorState error={courseQuery.error} onRetry={courseQuery.refetch} />
  }

  if (!isNew && !course) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Course not found"
        description="This course may have been deleted."
        action={
          <Link to="/admin/courses" className="btn btn-primary btn-sm">
            Back to courses
          </Link>
        }
      />
    )
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link
              to="/admin/courses"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <ArrowLeft className="size-3.5" />
              Courses
            </Link>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              {isNew ? 'New course' : 'Edit course'}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {isNew
                ? 'Fill in the course details, then add sections and lessons.'
                : `${totalLessons} lessons across ${sections.length} sections`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" as={Link} to="/admin/courses">
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {isNew ? 'Create course' : 'Save changes'}
            </Button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-5">
            {/* Basic information */}
            <div className="card p-5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Basic information
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                This is what learners see on the course card and detail page.
              </p>

              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="courseTitle" className="label">
                    Course title
                  </label>
                  <input
                    id="courseTitle"
                    value={form.title}
                    onChange={(event) => setField('title', event.target.value)}
                    placeholder="e.g. UI/UX Design for Beginners"
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="courseSlug" className="label">
                    URL slug
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="courseSlug"
                      value={form.slug}
                      onChange={(event) => setField('slug', event.target.value)}
                      placeholder="ui-ux-design-for-beginners"
                      className="input font-mono text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      onClick={() => setField('slug', slugify(form.title))}
                    >
                      Generate
                    </Button>
                  </div>
                </div>

                <div>
                  <label htmlFor="courseSubtitle" className="label">
                    Short subtitle
                  </label>
                  <input
                    id="courseSubtitle"
                    value={form.subtitle}
                    onChange={(event) => setField('subtitle', event.target.value)}
                    placeholder="One sentence that sells the course"
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="courseDescription" className="label">
                    Full description
                  </label>
                  <textarea
                    id="courseDescription"
                    rows={5}
                    value={form.description}
                    onChange={(event) => setField('description', event.target.value)}
                    placeholder="What will learners get from this course?"
                    className="input resize-y"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="courseOutcomes" className="label">
                      What you will learn
                    </label>
                    <textarea
                      id="courseOutcomes"
                      rows={5}
                      value={form.outcomes}
                      onChange={(event) => setField('outcomes', event.target.value)}
                      placeholder={'One outcome per line\nMaster Figma\nBuild a portfolio'}
                      className="input resize-y text-xs"
                    />
                    <p className="mt-1 text-[10px] text-slate-400">
                      One outcome per line.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="courseRequirements" className="label">
                      Requirements
                    </label>
                    <textarea
                      id="courseRequirements"
                      rows={5}
                      value={form.requirements}
                      onChange={(event) =>
                        setField('requirements', event.target.value)
                      }
                      placeholder={'One requirement per line\nA computer\nNo experience needed'}
                      className="input resize-y text-xs"
                    />
                    <p className="mt-1 text-[10px] text-slate-400">
                      One requirement per line.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Media */}
            <div className="card p-5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Media
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Use direct image and video URLs (MP4 or YouTube).
              </p>

              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="courseThumb" className="label">
                    Thumbnail URL
                  </label>
                  <input
                    id="courseThumb"
                    value={form.thumbnail_url}
                    onChange={(event) => setField('thumbnail_url', event.target.value)}
                    placeholder="https://images.unsplash.com/…"
                    className="input text-xs"
                  />
                </div>

                {form.thumbnail_url && (
                  <div className="aspect-[16/9] w-full max-w-sm overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src={form.thumbnail_url}
                      alt="Course thumbnail preview"
                      className="size-full object-cover"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="coursePreviewVideo" className="label">
                    Preview video URL
                  </label>
                  <input
                    id="coursePreviewVideo"
                    value={form.preview_video_url}
                    onChange={(event) =>
                      setField('preview_video_url', event.target.value)
                    }
                    placeholder="https://…/preview.mp4"
                    className="input text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Curriculum */}
            {!isNew && (
              <div className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Curriculum
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {sections.length} sections · {totalLessons} lessons
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openSectionModal()}
                  >
                    <Plus className="size-3.5" />
                    Add section
                  </Button>
                </div>

                {sections.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-700">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      No sections yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Add your first section, then add lessons inside it.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {sections.map((section, sectionIndex) => (
                      <div
                        key={section.id}
                        className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800"
                      >
                        <div className="flex items-center gap-2 bg-slate-50 px-3 py-2.5 dark:bg-slate-800/60">
                          <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white text-[10px] font-bold text-slate-500 dark:bg-slate-900 dark:text-slate-300">
                            {sectionIndex + 1}
                          </span>
                          <p className="min-w-0 flex-1 truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                            {section.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => openSectionModal(section)}
                            className="icon-btn size-7"
                            aria-label="Edit section"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteSectionTarget(section)}
                            className="icon-btn size-7 text-slate-400 hover:text-rose-500"
                            aria-label="Delete section"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                          {(section.lessons || []).map((lesson, lessonIndex) => (
                            <div
                              key={lesson.id}
                              className="flex items-center gap-2 px-3 py-2.5"
                            >
                              <Video className="size-3.5 shrink-0 text-slate-400" />
                              <p className="min-w-0 flex-1 truncate text-xs text-slate-600 dark:text-slate-300">
                                {lessonIndex + 1}. {lesson.title}
                              </p>
                              {lesson.is_free_preview && (
                                <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                  Preview
                                </span>
                              )}
                              <span className="shrink-0 text-[10px] text-slate-400">
                                {formatLessonDuration(lesson.duration_seconds)}
                              </span>
                              <button
                                type="button"
                                onClick={() => openLessonModal(section, lesson)}
                                className="icon-btn size-7"
                                aria-label="Edit lesson"
                              >
                                <Pencil className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteLessonTarget(lesson)}
                                className="icon-btn size-7 text-slate-400 hover:text-rose-500"
                                aria-label="Delete lesson"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          ))}

                          {(section.lessons || []).length === 0 && (
                            <p className="px-3 py-3 text-xs text-slate-400">
                              No lessons in this section yet.
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => openLessonModal(section)}
                          className="flex w-full items-center gap-1.5 border-t border-slate-100 px-3 py-2.5 text-xs font-semibold text-brand-600 hover:bg-brand-50/50 dark:border-slate-800 dark:text-brand-400 dark:hover:bg-brand-500/5"
                        >
                          <Plus className="size-3.5" />
                          Add lesson
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="card p-5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Pricing
              </h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="coursePrice" className="label">
                    Price (Ks)
                  </label>
                  <input
                    id="coursePrice"
                    type="number"
                    min="0"
                    step="1000"
                    value={form.price}
                    onChange={(event) => setField('price', event.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="courseOriginalPrice" className="label">
                    Original price (Ks)
                  </label>
                  <input
                    id="courseOriginalPrice"
                    type="number"
                    min="0"
                    step="1000"
                    value={form.original_price}
                    onChange={(event) =>
                      setField('original_price', event.target.value)
                    }
                    className="input"
                  />
                  <p className="mt-1 text-[10px] text-slate-400">
                    Shown crossed out when higher than the price.
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Course details
              </h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="courseCategory" className="label">
                    Category
                  </label>
                  <select
                    id="courseCategory"
                    value={form.category_id}
                    onChange={(event) => setField('category_id', event.target.value)}
                    className="input"
                  >
                    <option value="">No category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="courseInstructor" className="label">
                    Instructor
                  </label>
                  <select
                    id="courseInstructor"
                    value={form.instructor_id}
                    onChange={(event) => setField('instructor_id', event.target.value)}
                    className="input"
                  >
                    <option value="">No instructor</option>
                    {instructors.map((instructor) => (
                      <option key={instructor.id} value={instructor.id}>
                        {instructor.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="courseLevel" className="label">
                      Level
                    </label>
                    <select
                      id="courseLevel"
                      value={form.level}
                      onChange={(event) => setField('level', event.target.value)}
                      className="input"
                    >
                      {COURSE_LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="courseDuration" className="label">
                      Minutes
                    </label>
                    <input
                      id="courseDuration"
                      type="number"
                      min="0"
                      value={form.duration_minutes}
                      onChange={(event) =>
                        setField('duration_minutes', event.target.value)
                      }
                      className="input"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="courseLanguage" className="label">
                    Language
                  </label>
                  <input
                    id="courseLanguage"
                    value={form.language}
                    onChange={(event) => setField('language', event.target.value)}
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Publish course
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Visible to learners when on.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setField('is_published', !form.is_published)}
                  className={cn(
                    'relative h-6 w-11 shrink-0 rounded-full transition',
                    form.is_published
                      ? 'bg-brand-600'
                      : 'bg-slate-200 dark:bg-slate-700'
                  )}
                  aria-label="Toggle published"
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform',
                      form.is_published && 'translate-x-5'
                    )}
                  />
                </button>
              </div>

              <Button
                type="submit"
                className="mt-4 w-full"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {isNew ? 'Create course' : 'Save changes'}
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Section modal */}
      <Modal
        open={sectionModal.open}
        onClose={() => setSectionModal({ open: false, section: null, title: '' })}
        title={sectionModal.section ? 'Edit section' : 'Add section'}
        description="Sections group your lessons into a clear learning path."
        size="sm"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (!sectionModal.title.trim()) {
              toast.error('Please add a section title.')
              return
            }
            sectionMutation.mutate({
              section: sectionModal.section,
              title: sectionModal.title.trim(),
            })
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="sectionTitle" className="label">
              Section title
            </label>
            <input
              id="sectionTitle"
              autoFocus
              value={sectionModal.title}
              onChange={(event) =>
                setSectionModal((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="e.g. Introduction to UI/UX"
              className="input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setSectionModal({ open: false, section: null, title: '' })
              }
            >
              Cancel
            </Button>
            <Button type="submit" disabled={sectionMutation.isPending}>
              {sectionMutation.isPending && <Loader2 className="size-4 animate-spin" />}
              Save section
            </Button>
          </div>
        </form>
      </Modal>

      {/* Lesson modal */}
      <Modal
        open={lessonModal.open}
        onClose={() =>
          setLessonModal({
            open: false,
            section: null,
            lesson: null,
            values: emptyLesson,
          })
        }
        title={lessonModal.lesson ? 'Edit lesson' : 'Add lesson'}
        description={lessonModal.section?.title}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (!lessonModal.values.title.trim()) {
              toast.error('Please add a lesson title.')
              return
            }
            lessonMutation.mutate({
              lesson: lessonModal.lesson,
              section: lessonModal.section,
              values: lessonModal.values,
            })
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="lessonTitle" className="label">
              Lesson title
            </label>
            <input
              id="lessonTitle"
              autoFocus
              value={lessonModal.values.title}
              onChange={(event) =>
                setLessonModal((current) => ({
                  ...current,
                  values: { ...current.values, title: event.target.value },
                }))
              }
              placeholder="e.g. Welcome & course overview"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="lessonVideo" className="label">
              Video URL
            </label>
            <input
              id="lessonVideo"
              value={lessonModal.values.video_url}
              onChange={(event) =>
                setLessonModal((current) => ({
                  ...current,
                  values: { ...current.values, video_url: event.target.value },
                }))
              }
              placeholder="https://…/lesson.mp4 or YouTube link"
              className="input text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lessonDuration" className="label">
                Duration (seconds)
              </label>
              <input
                id="lessonDuration"
                type="number"
                min="0"
                value={lessonModal.values.duration_seconds}
                onChange={(event) =>
                  setLessonModal((current) => ({
                    ...current,
                    values: {
                      ...current.values,
                      duration_seconds: event.target.value,
                    },
                  }))
                }
                className="input"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 self-end pb-3 text-sm text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={lessonModal.values.is_free_preview}
                onChange={(event) =>
                  setLessonModal((current) => ({
                    ...current,
                    values: {
                      ...current.values,
                      is_free_preview: event.target.checked,
                    },
                  }))
                }
                className="size-4 rounded accent-brand-600"
              />
              Free preview
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setLessonModal({
                  open: false,
                  section: null,
                  lesson: null,
                  values: emptyLesson,
                })
              }
            >
              Cancel
            </Button>
            <Button type="submit" disabled={lessonMutation.isPending}>
              {lessonMutation.isPending && <Loader2 className="size-4 animate-spin" />}
              Save lesson
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteSectionTarget)}
        onClose={() => setDeleteSectionTarget(null)}
        onConfirm={() => deleteSectionMutation.mutate(deleteSectionTarget.id)}
        title="Delete this section?"
        description={`“${deleteSectionTarget?.title}” and all of its lessons will be permanently deleted.`}
        confirmLabel="Delete section"
        loading={deleteSectionMutation.isPending}
      />

      <ConfirmDialog
        open={Boolean(deleteLessonTarget)}
        onClose={() => setDeleteLessonTarget(null)}
        onConfirm={() => deleteLessonMutation.mutate(deleteLessonTarget.id)}
        title="Delete this lesson?"
        description={`“${deleteLessonTarget?.title}” will be removed from the curriculum.`}
        confirmLabel="Delete lesson"
        loading={deleteLessonMutation.isPending}
      />
    </>
  )
}
