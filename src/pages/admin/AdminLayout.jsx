import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  ReceiptText,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import Logo from '../../components/Logo'
import Avatar from '../../components/Avatar'
import ThemeToggle from '../../components/ThemeToggle'
import { useAuth } from '../../contexts/AuthContext'
import { cn } from '../../lib/utils'

const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/categories', label: 'Categories', icon: LayoutGrid },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
  { to: '/admin/students', label: 'Students', icon: Users },
]

export default function AdminLayout() {
  const { profile, user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out of the admin panel.')
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-slate-100 dark:bg-slate-950">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-slate-900 text-slate-300 lg:flex">
        <div className="px-5 py-5">
          <Logo light />
        </div>
        <div className="px-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase ring-1 ring-white/10">
            <ShieldCheck className="size-3" />
            Admin workspace
          </span>
        </div>

        <nav className="mt-5 flex-1 space-y-1 px-3">
          {adminNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                  isActive
                    ? 'bg-white text-slate-900'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                )
              }
            >
              <item.icon className="size-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-3">
          <Link
            to="/home"
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Back to app
          </Link>
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-2">
            <Avatar src={profile?.avatar_url} name={profile?.full_name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {profile?.full_name || 'Admin'}
              </p>
              <p className="truncate text-[10px] text-slate-400">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Sign out"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/90">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="lg:hidden">
                <Logo compact />
              </div>
              <div className="hidden lg:block">
                <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                  Admin workspace
                </p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  EduKita management
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <ThemeToggle />
              <Link to="/home" className="btn btn-outline btn-sm ml-1 hidden sm:inline-flex">
                <ArrowLeft className="size-3.5" />
                App
              </Link>
              <Avatar
                src={profile?.avatar_url}
                name={profile?.full_name}
                size="sm"
                className="ml-1"
              />
            </div>
          </div>

          {/* Mobile admin nav */}
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden">
            {adminNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition',
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  )
                }
              >
                <item.icon className="size-3.5" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
