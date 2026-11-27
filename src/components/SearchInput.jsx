import { Search, X } from 'lucide-react'
import { cn } from '../lib/utils'

export default function SearchInput({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search…',
  className,
  autoFocus = false,
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.(value)
      }}
      className={cn('relative', className)}
      role="search"
    >
      <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        className="input py-3 pr-10 pl-11 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange?.('')}
          className="absolute top-1/2 right-3 grid size-6 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      )}
    </form>
  )
}
