import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  Bell,
  BookOpen,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  Search,
  ShoppingCart,
  Sparkles,
  User,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import Logo from '../components/Logo'
import Avatar from '../components/Avatar'
import ThemeToggle from '../components/ThemeToggle'
import NotificationBell from '../components/NotificationBell'
import { useAuth } from '../contexts/AuthContext'
import { useStore } from '../contexts/StoreContext'
import { ensureWelcomeNotifications } from '../lib/api'
import { cn } from '../lib/utils'

const mainNav = [
  { to: '/home', label: 'Home', icon: Home, end: true },
  { to: '/categories', label: 'Categories', icon: LayoutGrid },
  { to: '/courses', label: 'Explore', icon: Search },
  { to: '/my-classes', label: 'My Classes', icon: BookOpen },
  { to: '/wishlist', label: 'Wishlist', icon: Heart, badge: 'wishlist' },
  { to: '/cart', label: 'Cart', icon: ShoppingCart, badge: 'cart' },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile', icon: User },
]

const bottomNav = [
  { to: '/home', label: 'Home', icon: Home, end: true },
  { to: '/categories', label: 'Categories', icon: LayoutGrid },
  { to: '/my-classes', label: 'My Classes', icon: BookOpen },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/profile', label: 'Account', icon: User },
]

function NavBadge({ count }) {
  if (!count) return null
  return (
    <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
      {count > 99 ? '99+' : count}
    </span>
  )
}

function Sidebar() {
  const { profile, user, isAdmin, signOut } = useAuth()
  const { cartCount, wishlistCount } = useStore()
  const navigate = useNavigate()

  const counts = { cart: cartCount, wishlist: wishlistCount }

  const handleSignOut = async () => {
    await signOut()
    toast.success('You have been signed out.')
    navigate('/login', { replace: true })
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200/80 bg-white lg:flex dark:border-slate-800 dark:bg-slate-900">
      <div className="px-5 py-6">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {mainNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'
              )
            }
          >
            <item.icon className="size-5" />
            {item.label}
            {item.badge && <NavBadge count={counts[item.badge]} />}
          </NavLink>
        ))}

        {isAdmin && (
          <div className="pt-4">
            <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase dark:text-slate-500">
              Manage
            </p>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'
                )
              }
            >
              <ShieldCheck className="size-5" />
              Admin panel
            </NavLink>
          </div>
        )}
      </nav>

      <div className="space-y-3 p-3">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-4 text-white">
          <div className="absolute -top-6 -right-6 size-20 rounded-full bg-white/10" />
          <div className="absolute -right-2 -bottom-8 size-24 rounded-full bg-white/10" />
          <Sparkles className="size-5 text-amber-300" />
          <p className="mt-2 text-sm font-bold">Learn something new</p>
          <p className="mt-1 text-xs leading-relaxed text-white/75">
            New courses are added every week. Keep growing.
          </p>
          <Link
            to="/courses"
            className="mt-3 inline-flex rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/25"
          >
            Browse courses
          </Link>
        </div>

        <div className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-slate-50 dark:hover:bg-slate-800/60">
          <Avatar src={profile?.avatar_url} name={profile?.full_name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
              {profile?.full_name || 'Learner'}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="icon-btn size-9"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}

function DesktopTopbar() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { profile, isAdmin } = useAuth()

  const submit = (event) => {
    event.preventDefault()
    navigate(`/courses${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
  }

  return (
    <header className="sticky top-0 z-30 hidden items-center gap-4 border-b border-slate-200/70 bg-white/85 px-8 py-3 backdrop-blur-lg lg:flex dark:border-slate-800/70 dark:bg-slate-950/85">
      <form onSubmit={submit} className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search courses, topics, instructors…"
          className="input py-2.5 pr-4 pl-11"
          aria-label="Search courses"
        />
      </form>

      <div className="ml-auto flex items-center gap-1">
        {isAdmin && (
          <Link
            to="/admin"
            className="mr-1 hidden items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 xl:inline-flex dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <ShieldCheck className="size-4" />
            Admin
          </Link>
        )}
        <ThemeToggle />
        <NotificationBell />
        <Link to="/profile" className="ml-2 flex items-center gap-2.5 rounded-full p-1 pr-3 transition hover:bg-slate-100 dark:hover:bg-slate-800">
          <Avatar src={profile?.avatar_url} name={profile?.full_name} size="sm" />
          <span className="max-w-28 truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
            {profile?.full_name?.split(' ')[0] || 'Learner'}
          </span>
        </Link>
      </div>
    </header>
  )
}

function MobileHeader() {
  const { profile } = useAuth()
  const { cartCount } = useStore()

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg lg:hidden dark:border-slate-800/70 dark:bg-slate-950/85">
      <div className="flex items-center justify-between gap-2 px-4 py-2.5">
        <Logo compact />
        <div className="flex items-center gap-0.5">
          <Link
            to="/cart"
            className="icon-btn relative"
            aria-label={`Cart${cartCount ? `, ${cartCount} items` : ''}`}
          >
            <ShoppingCart className="size-5" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-brand-600 px-1 py-0.5 text-[9px] leading-none font-bold text-white ring-2 ring-white dark:ring-slate-950">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>
          <ThemeToggle className="hidden sm:inline-flex" />
          <NotificationBell />
          <Link to="/profile" aria-label="Your profile" className="ml-1">
            <Avatar src={profile?.avatar_url} name={profile?.full_name} size="sm" />
          </Link>
        </div>
      </div>
    </header>
  )
}

function BottomNav() {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/95 backdrop-blur-lg lg:hidden dark:border-slate-800/80 dark:bg-slate-950/95">
      <div className="grid grid-cols-5">
        {bottomNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-semibold transition',
                isActive
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    'grid h-7 w-10 place-items-center rounded-full transition',
                    isActive && 'bg-brand-50 dark:bg-brand-500/10'
                  )}
                >
                  <item.icon className="size-5" />
                </span>
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export default function AppShell() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const welcomedRef = useRef(null)

  useEffect(() => {
    if (!user?.id || welcomedRef.current === user.id) return undefined

    welcomedRef.current = user.id
    let active = true

    ensureWelcomeNotifications(user.id)
      .then(() => {
        if (active) {
          queryClient.invalidateQueries({ queryKey: ['notifications', user.id] })
        }
      })
      .catch(() => {
        welcomedRef.current = null
      })

    return () => {
      active = false
    }
  }, [user?.id, queryClient])

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="lg:pl-64">
        <MobileHeader />
        <DesktopTopbar />
        <main className="page-container">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
