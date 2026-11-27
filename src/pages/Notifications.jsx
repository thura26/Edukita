import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Bell,
  BookOpen,
  CheckCheck,
  Megaphone,
  Tag,
} from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '../components/PageHeader'
import Tabs from '../components/Tabs'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { ListSkeleton } from '../components/Loaders'
import { useAuth } from '../contexts/AuthContext'
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../lib/api'
import { cn, timeAgo } from '../lib/utils'

const typeStyles = {
  system: {
    icon: Bell,
    tone: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400',
  },
  promo: {
    icon: Tag,
    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
  },
  course: {
    icon: BookOpen,
    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  },
}

export default function Notifications() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('all')

  const notificationsQuery = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => fetchNotifications(user.id),
    enabled: Boolean(user?.id),
  })

  const notifications = notificationsQuery.data || []
  const unread = notifications.filter((item) => !item.is_read).length

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] })

  const markOne = useMutation({
    mutationFn: (id) => markNotificationRead(id),
    onSuccess: invalidate,
  })

  const markAll = useMutation({
    mutationFn: () => markAllNotificationsRead(user.id),
    onSuccess: async () => {
      await invalidate()
      toast.success('All notifications marked as read')
    },
    onError: () => toast.error('Could not update notifications.'),
  })

  const filtered =
    tab === 'all' ? notifications : notifications.filter((item) => item.type === tab)

  const tabs = [
    { id: 'all', label: 'All', count: notifications.length },
    {
      id: 'system',
      label: 'System',
      count: notifications.filter((item) => item.type === 'system').length,
    },
    {
      id: 'promo',
      label: 'Promotions',
      count: notifications.filter((item) => item.type === 'promo').length,
    },
  ]

  const openNotification = (notification) => {
    if (!notification.is_read) markOne.mutate(notification.id)
    if (notification.link) navigate(notification.link)
  }

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Updates, promotions and learning reminders."
        back={false}
        actions={
          notifications.length > 0 && (
            <button
              type="button"
              onClick={() => markAll.mutate()}
              disabled={markAll.isPending || unread === 0}
              className="btn btn-outline btn-sm disabled:opacity-50"
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </button>
          )
        }
      />

      <Tabs tabs={tabs} value={tab} onChange={setTab} className="mb-5" />

      {notificationsQuery.isLoading ? (
        <ListSkeleton rows={4} />
      ) : notificationsQuery.error ? (
        <ErrorState error={notificationsQuery.error} onRetry={notificationsQuery.refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description={
            tab === 'all'
              ? 'When you enroll in courses or earn certificates, updates will appear here.'
              : 'There is nothing in this category right now.'
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((notification) => {
            const style = typeStyles[notification.type] || typeStyles.system
            const Icon = style.icon

            return (
              <button
                key={notification.id}
                type="button"
                onClick={() => openNotification(notification)}
                className={cn(
                  'card flex w-full items-start gap-3 p-4 text-left transition hover:border-brand-200 dark:hover:border-brand-800',
                  !notification.is_read &&
                    'border-brand-100 bg-brand-50/40 dark:border-brand-500/20 dark:bg-brand-500/5'
                )}
              >
                <span
                  className={cn(
                    'grid size-10 shrink-0 place-items-center rounded-xl',
                    style.tone
                  )}
                >
                  <Icon className="size-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={cn(
                        'text-sm font-bold text-slate-900 dark:text-white',
                        notification.is_read && 'font-semibold'
                      )}
                    >
                      {notification.title}
                    </p>
                    {!notification.is_read && (
                      <span className="mt-1 size-2 shrink-0 rounded-full bg-brand-500" />
                    )}
                  </div>
                  {notification.message && (
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {notification.message}
                    </p>
                  )}
                  <p className="mt-1.5 text-[10px] font-medium text-slate-400">
                    {timeAgo(notification.created_at)}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {unread > 0 && (
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <Megaphone className="size-3.5" />
          You have {unread} unread {unread === 1 ? 'notification' : 'notifications'}
        </p>
      )}
    </div>
  )
}
