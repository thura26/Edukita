import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../contexts/AuthContext'
import PageLoader from './Loaders'

export default function AdminRoute({ children }) {
  const { user, loading, isAdmin, profile, profileError } = useAuth()
  const location = useLocation()

  // Wait for the profile before deciding, otherwise a page refresh on /admin
  // would briefly look like a non-admin and redirect home.
  const checkingProfile = Boolean(user) && !profile && !profileError
  const denied = Boolean(user) && !isAdmin && !checkingProfile

  useEffect(() => {
    if (denied) toast.error('You do not have access to the admin area.')
  }, [denied])

  if (loading || checkingProfile) {
    return <PageLoader label="Checking your access…" />
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (!isAdmin) return <Navigate to="/home" replace />

  return children
}
