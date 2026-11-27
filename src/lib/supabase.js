import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(url && key)

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[EduKita] Supabase environment variables are missing. Copy .env.example to .env and add your project URL and publishable key.'
  )
}

export const supabase = createClient(
  url || 'http://localhost:54321',
  key || 'public-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      // AuthCallback and ResetPassword exchange the PKCE code explicitly, so
      // the client must not consume it first.
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  }
)
