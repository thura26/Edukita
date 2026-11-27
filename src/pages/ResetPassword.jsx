import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CircleAlert,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import Logo from '../components/Logo'
import Button from '../components/Button'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

export default function ResetPassword() {
  const navigate = useNavigate()
  const { updatePassword, signOut } = useAuth()

  const [status, setStatus] = useState('checking')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const prepare = async () => {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      const tokenHash = params.get('token_hash')
      const otpType = params.get('type')
      let exchangeError = null

      if (code) {
        const { error: codeError } = await supabase.auth.exchangeCodeForSession(code)
        exchangeError = codeError
      } else if (tokenHash && otpType === 'recovery') {
        // Supports the token-hash reset template recommended for PKCE projects.
        const { error: otpError } = await supabase.auth.verifyOtp({
          type: 'recovery',
          token_hash: tokenHash,
        })
        exchangeError = otpError
      } else {
        // Fallback for implicit-flow links that return tokens in the hash.
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
        const accessToken = hashParams.get('access_token')
        const refreshToken = hashParams.get('refresh_token')
        if (accessToken && refreshToken) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          })
          exchangeError = sessionError
        }
      }

      const { data } = await supabase.auth.getSession()
      if (!active) return

      if (data.session) {
        setStatus('ready')
      } else {
        setError(
          exchangeError?.message ||
            'This password reset link is invalid or has expired.'
        )
        setStatus('invalid')
      }
    }

    prepare()

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }

    setStatus('saving')
    const { error: updateError } = await updatePassword(password)

    if (updateError) {
      setError(updateError.message)
      setStatus('ready')
      return
    }

    await signOut()
    toast.success('Password updated. Sign in with your new password.')
    navigate('/login', { replace: true })
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-slate-50 px-5 py-10 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="card mt-8 p-6 sm:p-7">
          {status === 'checking' ? (
            <div className="py-6 text-center">
              <Loader2 className="mx-auto size-8 animate-spin text-brand-600" />
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Checking your reset link…
              </p>
            </div>
          ) : status === 'invalid' ? (
            <div className="text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
                <CircleAlert className="size-7" />
              </span>
              <h1 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
                Reset link expired
              </h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{error}</p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Request a new link from the sign-in page and try again.
              </p>
              <Link to="/login" className="btn btn-primary mt-5 w-full">
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                <ShieldCheck className="size-3.5" />
                Account recovery
              </span>
              <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
                Choose a new password
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Use at least 6 characters. You will sign in again after saving.
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="newPassword" className="label">
                    New password
                  </label>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="At least 6 characters"
                      className="input pr-11 pl-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="label">
                    Confirm password
                  </label>
                  <input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    placeholder="Type it again"
                    className="input"
                  />
                </div>

                {error && (
                  <p className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={status === 'saving'}
                >
                  {status === 'saving' ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <>
                      Save new password
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              </form>
            </>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-slate-400">
          EduKita · Better learning, better life
        </p>
      </div>
    </div>
  )
}
