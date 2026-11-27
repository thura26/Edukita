import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, LayoutGrid, Sparkles } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SearchInput from '../components/SearchInput'
import CategoryIcon from '../components/CategoryIcon'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { fetchCategoryCounts } from '../lib/api'

export default function Categories() {
  const [search, setSearch] = useState('')

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['category-counts'],
    queryFn: fetchCategoryCounts,
  })

  const categories = data || []
  const filtered = categories.filter((category) =>
    category.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="Explore every learning path on EduKita."
        back={false}
      />

      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white sm:p-8">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold tracking-wide uppercase ring-1 ring-white/20">
            <Sparkles className="size-3 text-amber-300" />
            Find your path
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-balance sm:text-3xl">
            What do you want to learn next?
          </h2>
          <p className="mt-2 text-sm text-white/75">
            From design and code to business and photography — pick a category and start
            building a skill that lasts.
          </p>
        </div>
        <LayoutGrid className="absolute -right-6 -bottom-6 size-40 text-white/10" />
      </div>

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search categories…"
        className="mb-6"
      />

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="skeleton h-36 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="No categories found"
          description={
            categories.length === 0
              ? 'Run the seed file to add the starter categories.'
              : `Nothing matches “${search}”. Try a different search.`
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {filtered.map((category) => (
            <Link
              key={category.id}
              to={`/courses?category=${category.slug}`}
              className="group card card-hover relative flex flex-col items-start gap-3 p-4 sm:p-5"
            >
              <div className="flex w-full items-start justify-between">
                <CategoryIcon icon={category.icon} color={category.color} size="lg" />
                <ArrowUpRight className="size-4 text-slate-300 transition group-hover:text-brand-500 dark:text-slate-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                  {category.name}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {category.course_count}{' '}
                  {category.course_count === 1 ? 'course' : 'courses'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
