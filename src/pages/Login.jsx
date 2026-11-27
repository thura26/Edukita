import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  LockKeyhole,
  Mail,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  User,
} from 'lucide-react'
import { toast } from 'sonner'
import Logo from '../components/Logo'
import Button from '../components/Button'
import Modal from '../components/Modal'
import { useAuth } from '../contexts/AuthContext'
import { cn } from '../lib/utils'

function GoogleIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.95H1.26v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.26a12 12 0 0 0 0 10.78l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44A11.96 11.96 0 0 0 12 0 12 12 0 0 0 1.26 6.61l4.01 3.1C6.22 6.87 8.87 4.76 12 4.76Z"
      />
    </svg>
  )
}

export default function Login() {
  const { user, loading: authLoading, signIn, signUp, signInWithGoogle, resetPassword } =
    useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/home'

  const [mode, setMode] = useState('signin')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [resetOpen, setResetOpen] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  if (!authLoading && user) {
    return <Navigate to={from.startsWith('/login') ? '/home' : from} replace />
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (mode === 'signup' && !fullName.trim()) {
      setError('Please tell us your name.')
      return
    }
    if (mode === 'signup' && !agree) {
      setError('Please accept the terms to create your account.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await signUp({
          email,
          password,
          fullName,
        })
        if (signUpError) throw signUpError

        if (data.session) {
          toast.success('Your account is ready. Welcome to EduKita!')
          navigate(from, { replace: true })
        } else {
          toast.success('Account created. Check your email to confirm it.')
          setMode('signin')
          setPassword('')
          setError('')
        }
      } else {
        const { error: signInError } = await signIn(email, password)
        if (signInError) throw signInError
        toast.success('Welcome back!')
        navigate(from, { replace: true })
      }
    } catch (submitError) {
      setError(submitError.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    const { error: googleError } = await signInWithGoogle()
    if (googleError) {
      setError(
        googleError.message ||
          'Google sign-in is not available yet. Please use email and password.'
      )
    }
  }

  const handleReset = async (event) => {
    event.preventDefault()
    if (!resetEmail.trim()) return
    setResetLoading(true)
    try {
      const { error: resetError } = await resetPassword(resetEmail)
      if (resetError) throw resetError
      setResetSent(true)
    } catch (resetError) {
      toast.error(resetError.message || 'Could not send the reset email.')
    } finally {
      setResetLoading(false)
    }
  }

  const closeReset = () => {
    setResetOpen(false)
    setResetSent(false)
    setResetEmail('')
  }

  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[1fr_1.05fr] dark:bg-slate-950">
      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-12 text-white lg:flex lg:flex-col">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute -top-20 -right-20 size-80 rounded-full bg-brand-400/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 size-96 rounded-full bg-white/10 blur-3xl" />

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative my-auto max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20 backdrop-blur">
            <Sparkles className="size-3.5 text-amber-300" />
            Your next chapter starts here
          </span>
          <h1 className="mt-6 text-4xl leading-tight font-extrabold text-balance">
            Learn a skill today.
            <br />
            Change your tomorrow.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            Pick up where you left off, discover something new, and earn certificates
            that prove what you can do.
          </p>

          <div className="mt-10 space-y-3">
            {[
              'Expert-led courses, updated for 2026',
              'Learn at your own pace on any device',
              'Verifiable certificates for every course',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-white/85">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-300" />
                {item}
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur">
            <Quote className="size-5 text-white/40" />
            <p className="mt-2 text-sm leading-relaxed text-white/85">
              “I finished the UI/UX course in three weeks and landed my first freelance
              project. The lessons were practical from day one.”
            </p>
            <div className="mt-4 flex items-center gap-3">
              <img
                src="https://i.pravatar.cc/80?img=47"
                alt=""
                className="size-9 rounded-full object-cover"
              />
              <div>
                <p className="text-xs font-bold">Thiri Aung</p>
                <div className="mt-0.5 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="size-3 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-white/50">
          <ShieldCheck className="size-4" />
          Your data is safe and secure with EduKita.
        </div>
      </div>

      {/* Form side */}
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between lg:hidden">
          <Logo />
          <Link to="/welcome" className="text-sm font-semibold text-slate-500">
            Back
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <div className="animate-fade-up">
            <div className="hidden lg:block">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                <GraduationCap className="size-3.5" />
                EduKita account
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">
              {mode === 'signin' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {mode === 'signin'
                ? 'Sign in to continue learning and pick up where you left off.'
                : 'Join thousands of learners building practical skills.'}
            </p>

            <div className="mt-7 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800/60">
              {[
                { id: 'signin', label: 'Sign in' },
                { id: 'signup', label: 'Sign up' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchMode(tab.id)}
                  className={cn(
                    'rounded-xl px-3 py-2 text-sm font-semibold transition',
                    mode === tab.id
                      ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-900 dark:text-brand-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="fullName" className="label">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="fullName"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Your name"
                      className="input pl-11"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="email" className="label">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="input pl-11"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="label">
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(email)
                        setResetOpen(true)
                      }}
                      className="mb-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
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
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {mode === 'signin' ? (
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                    className="size-4 rounded border-slate-300 text-brand-600 accent-brand-600"
                  />
                  Keep me signed in
                </label>
              ) : (
                <label className="flex cursor-pointer items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={(event) => setAgree(event.target.checked)}
                    className="mt-0.5 size-4 rounded border-slate-300 accent-brand-600"
                  />
                  <span>
                    I agree to the <span className="font-semibold text-slate-800 dark:text-slate-100">Terms of Service</span> and{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-100">Privacy Policy</span>.
                  </span>
                </label>
              )}

              {error && (
                <p className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                  {error}
                </p>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <>
                    {mode === 'signin' ? 'Sign in' : 'Create account'}
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span className="text-xs font-medium text-slate-400">or continue with</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              className="btn btn-outline w-full py-3"
            >
              <GoogleIcon className="size-5" />
              Continue with Google
            </button>

            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
              {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
                className="link"
              >
                {mode === 'signin' ? 'Sign up free' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400">
          © {new Date().getFullYear()} EduKita · Better learning, better life
        </p>
      </div>

      <Modal
        open={resetOpen}
        onClose={closeReset}
        title={resetSent ? 'Check your inbox' : 'Reset your password'}
        description={
          resetSent
            ? 'We sent a password reset link to your email address.'
            : 'Enter the email linked to your account and we will send you a reset link.'
        }
        size="sm"
      >
        {resetSent ? (
          <div className="mt-2 flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
            <p>
              Follow the link in the email to set a new password. If you do not see it,
              check your spam folder.
            </p>
          </div>
        ) : (
          <form onSubmit={handleReset} className="mt-2 space-y-4">
            <div>
              <label htmlFor="resetEmail" className="label">
                Email address
              </label>
              <input
                id="resetEmail"
                type="email"
                value={resetEmail}
                onChange={(event) => setResetEmail(event.target.value)}
                placeholder="you@example.com"
                className="input"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={resetLoading}>
              {resetLoading && <Loader2 className="size-4 animate-spin" />}
              Send reset link
            </Button>
          </form>
        )}
      </Modal>
    </div>
  )
}
