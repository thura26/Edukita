import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  CircleAlert,
  GraduationCap,
  Loader2,
  Search,
  ShieldCheck,
} from 'lucide-react'
import Logo from '../components/Logo'
import Button from '../components/Button'
import { verifyCertificate } from '../lib/api'
import { errorMessage, formatDate } from '../lib/utils'

export default function VerifyCertificate() {
  const { certNo } = useParams()
  const [number, setNumber] = useState(certNo || '')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [checked, setChecked] = useState(false)

  const verify = async (value) => {
    const trimmed = value.trim()
    if (!trimmed) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const data = await verifyCertificate(trimmed)
      if (!data) {
        setError('We could not find a certificate with that number.')
      } else {
        setResult(data)
      }
      setChecked(true)
    } catch (verifyError) {
      setError(errorMessage(verifyError, 'Could not verify this certificate right now.'))
      setChecked(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (certNo) verify(certNo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [certNo])

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-slate-200/70 bg-white/85 backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo />
          <Link to="/home" className="btn btn-outline btn-sm">
            <ArrowLeft className="size-3.5" />
            Back to EduKita
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <ShieldCheck className="size-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            Verify a certificate
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Enter the certificate number printed on an EduKita certificate to confirm
            that it is genuine.
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            verify(number)
          }}
          className="card mt-8 flex flex-col gap-3 p-4 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={number}
              onChange={(event) => setNumber(event.target.value)}
              placeholder="e.g. EDK-2026-AB12CD34"
              className="input pl-11 uppercase"
              aria-label="Certificate number"
            />
          </div>
          <Button type="submit" disabled={loading || !number.trim()}>
            {loading && <Loader2 className="size-4 animate-spin" />}
            Verify
          </Button>
        </form>

        {result && (
          <div className="card animate-pop mt-6 overflow-hidden">
            <div className="flex items-center gap-3 border-b border-emerald-100 bg-emerald-50/70 px-5 py-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
              <BadgeCheck className="size-6 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  Certificate verified
                </p>
                <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80">
                  This certificate was issued by EduKita.
                </p>
              </div>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 size-5 text-slate-400" />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                    Awarded to
                  </p>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {result.student_name || 'EduKita learner'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                  For completing
                </p>
                <p className="mt-1 font-bold text-slate-800 dark:text-slate-100">
                  {result.course_title}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                    Issued
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {formatDate(result.issued_at)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                    Certificate no.
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {result.certificate_no}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {checked && error && !result && (
          <div className="animate-pop mt-6 flex items-start gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
            <CircleAlert className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-bold">Certificate not found</p>
              <p className="mt-1 text-rose-600/90 dark:text-rose-300/90">{error}</p>
            </div>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-slate-400">
          EduKita certificates are issued automatically when you complete every lesson
          in a course.
        </p>
      </main>
    </div>
  )
}
