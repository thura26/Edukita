import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  LayoutGrid,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import CategoryIcon from '../../components/CategoryIcon'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import { useAuth } from '../../contexts/AuthContext'
import {
  createCategory,
  deleteCategory,
  fetchCategoryCounts,
  updateCategory,
} from '../../lib/api'
import { cn, errorMessage, slugify } from '../../lib/utils'

const ICON_OPTIONS = [
  { id: 'palette', label: 'Palette' },
  { id: 'code', label: 'Code' },
  { id: 'megaphone', label: 'Megaphone' },
  { id: 'briefcase', label: 'Briefcase' },
  { id: 'graduation', label: 'Graduation cap' },
  { id: 'sprout', label: 'Sprout' },
  { id: 'camera', label: 'Camera' },
  { id: 'music', label: 'Music' },
  { id: 'languages', label: 'Languages' },
  { id: 'book', label: 'Book' },
]

const COLOR_OPTIONS = [
  '#2563eb',
  '#7c3aed',
  '#f97316',
  '#0d9488',
  '#4f46e5',
  '#16a34a',
  '#db2777',
  '#9333ea',
  '#0284c7',
]

const emptyValues = {
  name: '',
  slug: '',
  icon: 'book',
  color: '#2563eb',
  sort_order: 0,
}

export default function AdminCategories() {
  const { isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState({
    open: false,
    category: null,
    values: emptyValues,
  })
  const [deleteTarget, setDeleteTarget] = useState(null)

  const categoriesQuery = useQuery({
    queryKey: ['category-counts'],
    queryFn: fetchCategoryCounts,
  })

  const categories = categoriesQuery.data || []

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return categories
    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(term) ||
        category.slug.toLowerCase().includes(term)
    )
  }, [categories, search])

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['category-counts'] })
    queryClient.invalidateQueries({ queryKey: ['categories'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] })
  }

  const saveMutation = useMutation({
    mutationFn: ({ category, values }) => {
      const payload = {
        name: values.name.trim(),
        slug: slugify(values.slug || values.name),
        icon: values.icon,
        color: values.color,
        sort_order: Number(values.sort_order) || 0,
      }
      return category
        ? updateCategory(category.id, payload)
        : createCategory(payload)
    },
    onSuccess: async (_, variables) => {
      await invalidate()
      setModal({ open: false, category: null, values: emptyValues })
      toast.success(variables.category ? 'Category updated' : 'Category created')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCategory(id),
    onSuccess: async () => {
      await invalidate()
      setDeleteTarget(null)
      toast.success('Category deleted')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const openCreate = () =>
    setModal({
      open: true,
      category: null,
      values: { ...emptyValues, sort_order: categories.length + 1 },
    })

  const openEdit = (category) =>
    setModal({
      open: true,
      category,
      values: {
        name: category.name || '',
        slug: category.slug || '',
        icon: category.icon || 'book',
        color: category.color || '#2563eb',
        sort_order: category.sort_order ?? 0,
      },
    })

  const setField = (key, value) =>
    setModal((current) => ({
      ...current,
      values: { ...current.values, [key]: value },
    }))

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!modal.values.name.trim()) {
      toast.error('Please add a category name.')
      return
    }
    saveMutation.mutate({ category: modal.category, values: modal.values })
  }

  if (!isAdmin) return null

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
            Catalogue
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Organise courses into the learning paths learners browse.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-3.5" />
          New category
        </Button>
      </div>

      <div className="card p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search categories…"
            className="input pl-11"
          />
        </div>
      </div>

      {categoriesQuery.isLoading ? (
        <div className="skeleton h-80 rounded-2xl" />
      ) : categoriesQuery.error ? (
        <ErrorState error={categoriesQuery.error} onRetry={categoriesQuery.refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title={categories.length === 0 ? 'No categories yet' : 'No matching categories'}
          description={
            categories.length === 0
              ? 'Create your first category to organise your course catalogue.'
              : 'Try a different search term.'
          }
          action={
            categories.length === 0 && (
              <Button size="sm" onClick={openCreate}>
                <Plus className="size-3.5" />
                New category
              </Button>
            )
          }
        />
      ) : (
        <div className="table-shell">
          <table className="table-base">
            <thead>
              <tr>
                <th>Category</th>
                <th>Courses</th>
                <th>Order</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((category) => (
                <tr key={category.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <CategoryIcon
                        icon={category.icon}
                        color={category.color}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {category.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {category.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {category.course_count}{' '}
                      {category.course_count === 1 ? 'course' : 'courses'}
                    </span>
                  </td>
                  <td className="text-xs text-slate-500 dark:text-slate-400">
                    {category.sort_order}
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(category)}
                        className="icon-btn size-8"
                        aria-label="Edit category"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(category)}
                        className="icon-btn size-8 text-slate-400 hover:text-rose-500"
                        aria-label="Delete category"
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

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, category: null, values: emptyValues })}
        title={modal.category ? 'Edit category' : 'New category'}
        description="Categories appear on the home screen and course filters."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="categoryName" className="label">
              Name
            </label>
            <input
              id="categoryName"
              autoFocus
              value={modal.values.name}
              onChange={(event) => setField('name', event.target.value)}
              placeholder="e.g. Design"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="categorySlug" className="label">
              URL slug
            </label>
            <div className="flex gap-2">
              <input
                id="categorySlug"
                value={modal.values.slug}
                onChange={(event) => setField('slug', event.target.value)}
                placeholder="design"
                className="input font-mono text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => setField('slug', slugify(modal.values.name))}
              >
                Generate
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="categoryIcon" className="label">
                Icon
              </label>
              <select
                id="categoryIcon"
                value={modal.values.icon}
                onChange={(event) => setField('icon', event.target.value)}
                className="input"
              >
                {ICON_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="categoryOrder" className="label">
                Sort order
              </label>
              <input
                id="categoryOrder"
                type="number"
                min="0"
                value={modal.values.sort_order}
                onChange={(event) => setField('sort_order', event.target.value)}
                className="input"
              />
            </div>
          </div>

          <div>
            <span className="label">Colour</span>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setField('color', color)}
                  className={cn(
                    'size-8 rounded-full transition',
                    modal.values.color === color
                      ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                      : 'hover:scale-110'
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Use colour ${color}`}
                />
              ))}
              <input
                type="color"
                value={modal.values.color}
                onChange={(event) => setField('color', event.target.value)}
                className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                aria-label="Custom colour"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <CategoryIcon
              icon={modal.values.icon}
              color={modal.values.color}
              size="md"
            />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {modal.values.name || 'Category preview'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                How this category will look
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setModal({ open: false, category: null, values: emptyValues })
              }
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending && <Loader2 className="size-4 animate-spin" />}
              {modal.category ? 'Save changes' : 'Create category'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        title="Delete this category?"
        description={`“${deleteTarget?.name}” will be removed. Courses in this category will stay published but become uncategorised.`}
        confirmLabel="Delete category"
        loading={deleteMutation.isPending}
      />
    </div>
  )
}
