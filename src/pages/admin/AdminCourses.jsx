import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  BookOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import ConfirmDialog from '../../components/ConfirmDialog'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import { useAuth } from '../../contexts/AuthContext'
import {
  deleteCourse,
  fetchAdminCourses,
  updateCourse,
} from '../../lib/api'
import { cn, errorMessage, formatPrice } from '../../lib/utils'

export default function AdminCourses() {
  const { isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const coursesQuery = useQuery({
    queryKey: ['admin', 'courses'],
    queryFn: fetchAdminCourses,
  })

  const courses = coursesQuery.data || []

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
    queryClient.invalidateQueries({ queryKey: ['courses'] })
  }

  const publishMutation = useMutation({
    mutationFn: ({ id, isPublished }) =>
      updateCourse(id, { is_published: isPublished }),
    onSuccess: async (_, variables) => {
      await invalidate()
      toast.success(
        variables.isPublished ? 'Course published' : 'Course moved to drafts'
      )
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCourse(id),
    onSuccess: async () => {
      await invalidate()
      setDeleteTarget(null)
      toast.success('Course deleted')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return courses
    return courses.filter(
      (course) =>
        course.title.toLowerCase().includes(term) ||
        course.category?.name?.toLowerCase().includes(term) ||
        course.instructor?.name?.toLowerCase().includes(term)
    )
  }, [courses, search])

  if (!isAdmin) return null

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
            Catalogue
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            Courses
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create, edit and publish courses and their curriculum.
          </p>
        </div>
        <Link to="/admin/courses/new" className="btn btn-primary btn-sm">
          <Plus className="size-3.5" />
          New course
        </Link>
      </div>

      <div className="card p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search courses by title, category or instructor…"
            className="input pl-11"
          />
        </div>
      </div>

      {coursesQuery.isLoading ? (
        <div className="skeleton h-96 rounded-2xl" />
      ) : coursesQuery.error ? (
        <ErrorState error={coursesQuery.error} onRetry={coursesQuery.refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={courses.length === 0 ? 'No courses yet' : 'No matching courses'}
          description={
            courses.length === 0
              ? 'Create your first course and start building your catalogue.'
              : 'Try a different search term.'
          }
          action={
            courses.length === 0 && (
              <Link to="/admin/courses/new" className="btn btn-primary btn-sm">
                <Plus className="size-3.5" />
                New course
              </Link>
            )
          }
        />
      ) : (
        <div className="table-shell">
          <table className="table-base">
            <thead>
              <tr>
                <th>Course</th>
                <th>Category</th>
                <th>Price</th>
                <th>Lessons</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((course) => (
                <tr key={course.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        <img
                          src={course.thumbnail_url}
                          alt=""
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-1 max-w-56 text-sm font-bold text-slate-900 dark:text-white">
                          {course.title}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {course.instructor?.name || 'No instructor'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="text-xs text-slate-500 dark:text-slate-400">
                    {course.category?.name || '—'}
                  </td>
                  <td className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {formatPrice(course.price)}
                  </td>
                  <td className="text-xs text-slate-500 dark:text-slate-400">
                    {course.lessons_count}
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() =>
                        publishMutation.mutate({
                          id: course.id,
                          isPublished: !course.is_published,
                        })
                      }
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold transition',
                        course.is_published
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      )}
                    >
                      <span
                        className={cn(
                          'size-1.5 rounded-full',
                          course.is_published ? 'bg-emerald-500' : 'bg-slate-400'
                        )}
                      />
                      {course.is_published ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/admin/courses/${course.id}/edit`}
                        className="icon-btn size-8"
                        aria-label="Edit course"
                      >
                        <Pencil className="size-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(course)}
                        className="icon-btn size-8 text-slate-400 hover:text-rose-500"
                        aria-label="Delete course"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        title="Delete this course?"
        description={`“${deleteTarget?.title}” and all of its sections, lessons and enrollments will be permanently removed.`}
        confirmLabel="Delete course"
        loading={deleteMutation.isPending}
      />
    </div>
  )
}
