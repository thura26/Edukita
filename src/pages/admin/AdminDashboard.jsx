import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  BookOpen,
  DollarSign,
  Plus,
  ReceiptText,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import StatCard from '../../components/StatCard'
import ErrorState from '../../components/ErrorState'
import { useAuth } from '../../contexts/AuthContext'
import { fetchAdminOverview } from '../../lib/api'
import {
  formatCompact,
  formatDate,
  formatPrice,
  cn,
} from '../../lib/utils'

const statusStyles = {
  paid: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  refunded: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  failed: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
}

export default function AdminDashboard() {
  const { profile } = useAuth()

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: fetchAdminOverview,
  })

  if (error) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            Welcome back, {profile?.full_name?.split(' ')[0] || 'Admin'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here is what is happening across EduKita today.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/courses/new" className="btn btn-primary btn-sm">
            <Plus className="size-3.5" />
            New course
          </Link>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            <ReceiptText className="size-3.5" />
            Orders
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-28 rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard
              icon={DollarSign}
              label="Revenue"
              value={formatPrice(data.revenue)}
              hint="From paid orders"
              tone="emerald"
            />
            <StatCard
              icon={Users}
              label="Students"
              value={formatCompact(data.studentCount)}
              hint="Registered accounts"
              tone="brand"
            />
            <StatCard
              icon={BookOpen}
              label="Courses"
              value={data.courseCount}
              hint="Published and drafts"
              tone="violet"
            />
            <StatCard
              icon={ReceiptText}
              label="Orders"
              value={data.orderCount}
              hint="All time"
              tone="amber"
            />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        {/* Revenue chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Revenue this week
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Last 7 days of paid enrollments
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              Live
            </span>
          </div>

          <div className="mt-5 h-64 w-full">
            {isLoading ? (
              <div className="skeleton size-full rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.revenueByDay}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(148,163,184,0.25)"
                  />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    tickFormatter={(value) => formatCompact(value)}
                    width={44}
                  />
                  <Tooltip
                    formatter={(value) => [formatPrice(value), 'Revenue']}
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid rgba(148,163,184,0.2)',
                      fontSize: 12,
                      boxShadow: '0 12px 30px -12px rgba(15,23,42,0.25)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fill="url(#revenueFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top courses */}
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Top courses
            </h2>
            <Link
              to="/admin/courses"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400"
            >
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="skeleton h-14 rounded-xl" />
              ))
            ) : data.topCourses.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                No courses yet. Add your first course to get started.
              </p>
            ) : (
              data.topCourses.map((course, index) => (
                <div key={course.id} className="flex items-center gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {index + 1}
                  </span>
                  <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <img
                      src={course.thumbnail_url}
                      alt=""
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-xs font-bold text-slate-800 dark:text-slate-100">
                      {course.title}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {formatCompact(course.students_count)} students ·{' '}
                      {Number(course.rating).toFixed(1)} ★
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Recent orders
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              The latest enrollments across the platform
            </p>
          </div>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            View all
          </Link>
        </div>

        <div className="table-shell border-0">
          <table className="table-base">
            <thead>
              <tr>
                <th>Order</th>
                <th>Student</th>
                <th>Course</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading orders…
                  </td>
                </tr>
              ) : data.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                data.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="font-mono text-xs text-slate-400">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="font-semibold text-slate-700 dark:text-slate-200">
                      {order.profile?.full_name || 'Learner'}
                    </td>
                    <td className="max-w-48 truncate text-slate-500 dark:text-slate-400">
                      {order.items?.[0]?.course?.title || '—'}
                    </td>
                    <td className="font-bold text-slate-800 dark:text-slate-100">
                      {formatPrice(order.total_amount)}
                    </td>
                    <td>
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-bold capitalize',
                          statusStyles[order.status] || statusStyles.pending
                        )}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="text-xs text-slate-400">
                      {formatDate(order.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
