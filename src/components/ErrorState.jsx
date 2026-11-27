import { Database, RefreshCw, TriangleAlert } from 'lucide-react'
import Button from './Button'
import { errorMessage, isSchemaMissing } from '../lib/utils'

export default function ErrorState({ error, onRetry, className }) {
  const schemaMissing = isSchemaMissing(error)

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-3xl border border-rose-100 bg-rose-50/50 px-6 py-12 text-center dark:border-rose-500/20 dark:bg-rose-500/5 ${className || ''}`}
    >
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
        {schemaMissing ? <Database className="size-7" /> : <TriangleAlert className="size-7" />}
      </span>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">
        {schemaMissing ? 'Database setup required' : 'Could not load this content'}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
        {errorMessage(error)}
      </p>
      {schemaMissing && (
        <div className="mt-4 w-full max-w-md rounded-2xl bg-white p-4 text-left text-xs text-slate-600 shadow-sm dark:bg-slate-900 dark:text-slate-300">
          <p className="font-bold text-slate-900 dark:text-white">Quick fix:</p>
          <ol className="mt-2 list-decimal space-y-1 pl-4">
            <li>Open your Supabase project → SQL Editor</li>
            <li>
              Run <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">supabase/migration.sql</code>
            </li>
            <li>
              Run <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">supabase/seed.sql</code>
            </li>
            <li>Refresh this page</li>
          </ol>
        </div>
      )}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw className="size-4" />
          Try again
        </Button>
      )}
    </div>
  )
}
