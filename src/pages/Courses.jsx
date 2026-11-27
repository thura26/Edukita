import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, SlidersHorizontal, X } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SearchInput from '../components/SearchInput'
import CourseCard from '../components/CourseCard'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { CourseGridSkeleton } from '../components/Loaders'
import useDebouncedValue from '../hooks/useDebouncedValue'
import { fetchCategories, fetchCourses } from '../lib/api'
import { COURSE_FILTERS, SORT_OPTIONS } from '../lib/constants'
import { cn } from '../lib/utils'

export default function Courses() {
  const [params, setParams] = useSearchParams()

  const q = params.get('q') || ''
  const categorySlug = params.get('category') || ''
  const filter = params.get('filter') || 'all'
  const sortParam = params.get('sort') || ''

  const [search, setSearch] = useState(q)
  const debouncedSearch = useDebouncedValue(search, 350)

  useEffect(() => {
    setSearch(q)
  }, [q])

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

  const categories = categoriesQuery.data || []
  const activeCategory = categories.find((category) => category.slug === categorySlug)

  const sort =
    sortParam ||
    (filter === 'newest' ? 'newest' : filter === 'popular' ? 'popular' : 'popular')

  const coursesQuery = useQuery({
    queryKey: [
      'courses',
      {
        q: debouncedSearch,
        categoryId: activeCategory?.id || null,
        sort,
        free: filter === 'free',
      },
    ],
    queryFn: () =>
      fetchCourses({
        search: debouncedSearch,
        categoryId: activeCategory?.id,
        sort,
        free: filter === 'free',
      }),
    enabled: !categorySlug || categoriesQuery.isSuccess,
  })

  const courses = coursesQuery.data || []
  const hasFilters = Boolean(q || categorySlug || filter !== 'all' || sortParam)

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const setFilter = (id) => {
    const next = new URLSearchParams(params)
    next.delete('filter')
    next.delete('sort')
    if (id !== 'all') next.set('filter', id)
    setParams(next, { replace: true })
  }

  const clearAll = () => {
    setSearch('')
    setParams(new URLSearchParams(), { replace: true })
  }

  const resultLabel = useMemo(() => {
    if (coursesQuery.isLoading) return 'Searching…'
    return `${courses.length} ${courses.length === 1 ? 'course' : 'courses'} found`
  }, [courses.length, coursesQuery.isLoading])

  return (
    <div>
      <PageHeader
        title="Explore Courses"
        subtitle="Practical, expert-led courses for where you want to go next."
        back={false}
      />

      <SearchInput
        value={search}
        onChange={setSearch}
        onSubmit={(value) => updateParam('q', value.trim())}
        placeholder="Search by course, topic or mentor…"
        className="mb-4"
      />

      {/* Filters */}
      <div className="mb-5 space-y-3">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {COURSE_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn('chip', filter === item.id && 'chip-active')}
            >
              {item.label}
            </button>
          ))}

          <span className="mx-1 hidden w-px shrink-0 bg-slate-200 sm:block dark:bg-slate-800" />

          <button
            type="button"
            onClick={() => updateParam('category', '')}
            className={cn('chip', !categorySlug && 'chip-active')}
          >
            All categories
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => updateParam('category', category.slug)}
              className={cn('chip', categorySlug === category.slug && 'chip-active')}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {resultLabel}
            {activeCategory && (
              <span className="ml-1 text-slate-400">in {activeCategory.name}</span>
            )}
          </p>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-slate-400" />
            <select
              value={sortParam || sort}
              onChange={(event) => updateParam('sort', event.target.value)}
              className="input w-auto py-2 text-xs font-semibold"
              aria-label="Sort courses"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="size-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {coursesQuery.isLoading ? (
        <CourseGridSkeleton count={8} />
      ) : coursesQuery.error ? (
        <ErrorState error={coursesQuery.error} onRetry={coursesQuery.refetch} />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses match your filters"
          description="Try a different search term, category or filter — or clear everything to start again."
          action={
            hasFilters ? (
              <button type="button" onClick={clearAll} className="btn btn-primary btn-sm">
                Clear filters
              </button>
            ) : (
              <span className="text-xs text-slate-400">
                Add courses from the admin panel to get started.
              </span>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  )
}
