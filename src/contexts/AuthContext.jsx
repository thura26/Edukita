import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { supabase } from '../lib/supabase'
import { ensureProfile, fetchProfile } from '../lib/api'

const AuthContext = createContext(null)

function profileFromUser(user) {
  if (!user) return null
  const meta = user.user_metadata || {}
  return {
    id: user.id,
    full_name:
      meta.full_name || meta.name || (user.email ? user.email.split('@')[0] : 'Learner'),
    avatar_url: meta.avatar_url || meta.picture || null,
    role: 'student',
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileError, setProfileError] = useState(null)

  const loadProfile = useCallback(async (user) => {
    if (!user) {
      setProfile(null)
      return null
    }
    setProfileLoading(true)
    setProfileError(null)
    try {
      let data = await fetchProfile(user.id)
      if (!data) data = await ensureProfile(user)
      setProfile(data)
      setProfileError(null)
      return data
    } catch (error) {
      setProfileError(error)
      setProfile(profileFromUser(user))
      return null
    } finally {
      setProfileLoading(false)
    }
  }, [])

  useEffect(() => {
    let mounted = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return
        setSession(data.session ?? null)
        setLoading(false)
      })
      .catch(() => {
        if (mounted) setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!session?.user) {
      setProfile(null)
      return
    }
    loadProfile(session.user)
  }, [session?.user?.id, loadProfile])

  const signIn = useCallback(
    (email, password) =>
      supabase.auth.signInWithPassword({ email: email.trim(), password }),
    []
  )

  const signUp = useCallback(
    ({ email, password, fullName }) =>
      supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName?.trim() || '' },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      }),
    []
  )

  const signInWithGoogle = useCallback(
    () =>
      supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: { prompt: 'select_account' },
        },
      }),
    []
  )

  const signOut = useCallback(() => supabase.auth.signOut(), [])

  const resetPassword = useCallback(
    (email) =>
      supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      }),
    []
  )

  const updatePassword = useCallback(
    (password) => supabase.auth.updateUser({ password }),
    []
  )

  const refreshProfile = useCallback(() => {
    if (session?.user) return loadProfile(session.user)
    return Promise.resolve(null)
  }, [session?.user, loadProfile])

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      profileLoading,
      profileError,
      isAdmin: profile?.role === 'admin',
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
    }),
    [
      session,
      profile,
      loading,
      profileLoading,
      profileError,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
