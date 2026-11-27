import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Heart,
  HelpCircle,
  Loader2,
  LogOut,
  Pencil,
  ReceiptText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import Avatar from '../components/Avatar'
import Button from '../components/Button'
import Modal from '../components/Modal'
import ThemeToggle from '../components/ThemeToggle'
import ConfirmDialog from '../components/ConfirmDialog'
import { useAuth } from '../contexts/AuthContext'
import { fetchLearnerStats, updateProfile } from '../lib/api'
import { errorMessage, formatDate } from '../lib/utils'

function MenuRow({
  to,
  href,
  onClick,
  icon: Icon,
  title,
  description,
  danger = false,
}) {
  const content = (
    <>
      <span
        className={
          danger
            ? 'grid size-10 place-items-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400'
            : 'grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
        }
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
          {title}
        </span>
        {description && (
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            {description}
          </span>
        )}
      </span>
      {!danger && (
        <ChevronRight className="size-4 shrink-0 text-slate-300 dark:text-slate-600" />
      )}
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
      >
        {content}
      </a>
    )
  }

  if (to) {
    return (
      <Link
        to={to}
        className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
      >
        {content}
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
    >
      {content}
    </button>
  )
}

export default function Profile() {
  const { user, profile, isAdmin, refreshProfile, signOut } = useAuth()
  const navigate = useNavigate()

  const [editOpen, setEditOpen] = useState(false)
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '')
  const [logoutOpen, setLogoutOpen] = useState(false)

  const statsQuery = useQuery({
    queryKey: ['learner-stats', user?.id],
    queryFn: () => fetchLearnerStats(user.id),
    enabled: Boolean(user?.id),
  })

  const stats = statsQuery.data || {
    enrolled: 0,
    completed: 0,
    certificates: 0,
    orders: 0,
  }

  const updateMutation = useMutation({
    mutationFn: (updates) => updateProfile(user.id, updates),
    onSuccess: async () => {
      await refreshProfile()
      toast.success('Profile updated')
      setEditOpen(false)
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const openEdit = () => {
    setFullName(profile?.full_name || '')
    setAvatarUrl(profile?.avatar_url || '')
    setEditOpen(true)
  }

  const handleSave = (event) => {
    event.preventDefault()
    updateMutation.mutate({
      full_name: fullName.trim() || profile?.full_name || 'Learner',
      avatar_url: avatarUrl.trim() || null,
    })
  }

  const handleLogout = async () => {
    await signOut()
    toast.success('You have been signed out.')
    navigate('/login', { replace: true })
  }

  return (
    <div>
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-5 text-white sm:p-7">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="absolute -top-16 -right-12 size-52 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Avatar
            src={profile?.avatar_url}
            name={profile?.full_name}
            size="xl"
            ring
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold sm:text-2xl">
                {profile?.full_name || 'EduKita Learner'}
              </h1>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-200 ring-1 ring-amber-300/30">
                  <ShieldCheck className="size-3" />
                  Admin
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-sm text-white/70">{user?.email}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-white/60">
              <CalendarDays className="size-3.5" />
              Member since {formatDate(profile?.created_at || user?.created_at)}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={openEdit}
            className="border-white/30 bg-white/10 text-white hover:border-white/50 hover:bg-white/20 hover:text-white"
          >
            <Pencil className="size-3.5" />
            Edit profile
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { label: 'Enrolled', value: stats.enrolled, icon: BookOpen },
          { label: 'Completed', value: stats.completed, icon: Award },
          { label: 'Certificates', value: stats.certificates, icon: Sparkles },
        ].map((item) => (
          <div key={item.label} className="card p-3 text-center sm:p-4">
            <item.icon className="mx-auto size-4 text-brand-500" />
            <p className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white">
              {item.value}
            </p>
            <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {/* Menu */}
      <div className="mt-5 space-y-4">
        <div className="card p-3">
          <p className="px-2 pt-1 pb-1 text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
            Learning
          </p>
          <MenuRow
            to="/my-classes"
            icon={BookOpen}
            title="My Classes"
            description="Continue your courses and track progress"
          />
          <MenuRow
            to="/my-classes?tab=certificates"
            icon={Award}
            title="Certificates"
            description="View and download your certificates"
          />
          <MenuRow
            to="/wishlist"
            icon={Heart}
            title="Wishlist"
            description="Courses you saved for later"
          />
          <MenuRow
            to="/orders"
            icon={ReceiptText}
            title="Order history"
            description="Receipts and past payments"
          />
        </div>

        <div className="card p-3">
          <p className="px-2 pt-1 pb-1 text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
            Preferences
          </p>
          <div className="px-2 py-2">
            <ThemeToggle withLabel />
          </div>
          <MenuRow
            to="/notifications"
            icon={Bell}
            title="Notifications"
            description="Manage updates and promotions"
          />
          <MenuRow
            href="mailto:hello@edukita.app"
            icon={HelpCircle}
            title="Help & support"
            description="We are here to help you learn"
          />
          {isAdmin && (
            <MenuRow
              to="/admin"
              icon={ShieldCheck}
              title="Admin panel"
              description="Manage courses, orders and students"
            />
          )}
        </div>

        <div className="card p-3">
          <MenuRow
            onClick={() => setLogoutOpen(true)}
            icon={LogOut}
            title="Sign out"
            danger
          />
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        EduKita · Better learning, better life
      </p>

      {/* Edit modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit profile"
        description="Update how your name and photo appear across EduKita."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <Avatar src={avatarUrl} name={fullName} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {fullName || 'Your name'}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {user?.email}
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="profileName" className="label">
              Full name
            </label>
            <input
              id="profileName"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Your name"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="profileAvatar" className="label">
              Avatar URL
            </label>
            <input
              id="profileAvatar"
              value={avatarUrl}
              onChange={(event) => setAvatarUrl(event.target.value)}
              placeholder="https://…"
              className="input"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Paste a link to an image. Leave empty to use your initials.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Loader2 className="size-4 animate-spin" />}
              Save changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
        title="Sign out of EduKita?"
        description="You can sign back in at any time and continue where you left off."
        confirmLabel="Sign out"
      />
    </div>
  )
}
