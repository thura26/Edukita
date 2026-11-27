import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'
import { cn } from '../lib/utils'

export default function ThemeToggle({ className, withLabel = false }) {
  const { isDark, toggleTheme } = useTheme()

  if (withLabel) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className="flex w-full items-center justify-between gap-3 rounded-2xl px-1 py-1 text-left"
        aria-label="Toggle dark mode"
      >
        <span className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {isDark ? <Moon className="size-5" /> : <Sun className="size-5" />}
          </span>
          <span>
            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
              Dark mode
            </span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {isDark ? 'On — easier on the eyes' : 'Off — bright and clear'}
            </span>
          </span>
        </span>
        <span
          className={cn(
            'relative h-6 w-11 shrink-0 rounded-full transition',
            isDark ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform',
              isDark && 'translate-x-5'
            )}
          />
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn('icon-btn', className)}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  )
}
