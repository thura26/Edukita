import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ReceiptText } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { ListSkeleton } from '../components/Loaders'
import { useAuth } from '../contexts/AuthContext'
import { fetchMyOrders } from '../lib/api'
import { PAYMENT_METHODS } from '../lib/constants'
import { cn, formatDate, formatPrice } from '../lib/utils'

const statusStyles = {
  paid: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  refunded: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  failed: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
}

export default function Orders() {
  const { user } = useAuth()

  const ordersQuery = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: () => fetchMyOrders(user.id),
    enabled: Boolean(user?.id),
  })

  const orders = ordersQuery.data || []

  return (
    <div>
      <PageHeader
        title="Order history"
        subtitle="Receipts and payments for your enrollments."
        back
      />

      {ordersQuery.isLoading ? (
        <ListSkeleton rows={3} />
      ) : ordersQuery.error ? (
        <ErrorState error={ordersQuery.error} onRetry={ordersQuery.refetch} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No orders yet"
          description="When you enroll in a course, your receipt will appear here."
          action={
            <Link to="/courses" className="btn btn-primary btn-sm">
              Browse courses
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const method =
              PAYMENT_METHODS.find((item) => item.id === order.payment_method)?.name ||
              order.payment_method

            return (
              <div key={order.id} className="card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-slate-400">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(order.created_at)} · {method}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[10px] font-bold capitalize',
                      statusStyles[order.status] || statusStyles.pending
                    )}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {(order.items || []).map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        <img
                          src={item.course?.thumbnail_url}
                          alt=""
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {item.course?.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.course?.instructor?.name}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Total paid
                  </span>
                  <span className="font-extrabold text-brand-700 dark:text-brand-400">
                    {formatPrice(order.total_amount)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
