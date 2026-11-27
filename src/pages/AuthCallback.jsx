import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CircleAlert } from 'lucide-react'
import Logo from '../components/Logo'
import { Spinner } from '../components/Loaders'
import { supabase } from '../lib/supabase'

export default function AuthCallback() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const completeSignIn = async () => {
      const params = new URLSearchParams(window.location.search)
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))

      const oauthError =
        params.get('error_description') ||
        hashParams.get('error_description') ||
        params.get('error') ||
        hashParams.get('error')

      if (oauthError) {
        if (active) setError(oauthError.replace(/\+/g, ' '))
        return
      }

      const code = params.get('code')
      let exchangeError = null

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        exchangeError = error
      } else {
        // Fallback for implicit-flow links that return tokens in the hash.
        const accessToken = hashParams.get('access_token')
        const refreshToken = hashParams.get('refresh_token')
        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          })
          exchangeError = error
        }
      }

      // The code may already have been consumed by the Supabase client, so a
      // failed exchange is only an error when there is no session either.
      const { data } = await supabase.auth.getSession()
      if (!active) return

      if (data.session) {
        navigate('/home', { replace: true })
      } else {
        setError(
          exchangeError?.message ||
            'We could not complete the sign-in. Please try again.'
        )
      }
    }

    completeSignIn()

    return () => {
      active = false
    }
  }, [navigate])

  return (
    <div className="grid min-h-dvh place-items-center bg-slate-50 px-5 dark:bg-slate-950">
      <div className="w-full max-w-sm text-center">
        <div className="flex justify-center">
          <Logo />
        </div>

        {error ? (
          <div className="card mt-8 p-6">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              <CircleAlert className="size-6" />
            </span>
            <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
              Sign-in could not be completed
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{error}</p>
            <Link to="/login" className="btn btn-primary mt-5 w-full">
              Back to sign in
            </Link>
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center gap-3">
            <Spinner className="size-6 text-brand-600" />
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Signing you in…
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
