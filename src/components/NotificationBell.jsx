import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { fetchNotifications } from '../lib/api'
import { cn } from '../lib/utils'

export default function NotificationBell({ className }) {
  const { user } = useAuth()

  const { data } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => fetchNotifications(user.id),
    enabled: Boolean(user?.id),
  })

  const unread = (data || []).filter((item) => !item.is_read).length

  return (
    <Link
      to="/notifications"
      className={cn('icon-btn relative', className)}
      aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
    >
      <Bell className="size-5" />
      {unread > 0 && (
        <span className="absolute top-1.5 right-1 grid min-w-4 place-items-center rounded-full bg-rose-500 px-1 py-0.5 text-[9px] leading-none font-bold text-white ring-2 ring-white dark:ring-slate-950">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </Link>
  )
}
