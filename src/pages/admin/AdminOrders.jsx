import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, ReceiptText, Search } from 'lucide-react'
import { toast } from 'sonner'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import { useAuth } from '../../contexts/AuthContext'
import { fetchAdminOrders, updateOrderStatus } from '../../lib/api'
import { PAYMENT_METHODS } from '../../lib/constants'
import { cn, errorMessage, formatDate, formatPrice } from '../../lib/utils'

const STATUS_FILTERS = ['all', 'paid', 'pending', 'refunded', 'failed']

const statusStyles = {
  paid: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  refunded: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  failed: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
}

export default function AdminOrders() {
  const { isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')

  const ordersQuery = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: fetchAdminOrders,
  })

  const orders = ordersQuery.data || []

  const updateMutation = useMutation({
    mutationFn: ({ id, nextStatus }) => updateOrderStatus(id, nextStatus),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] }),
      ])
      toast.success('Order status updated')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return orders.filter((order) => {
      if (status !== 'all' && order.status !== status) return false
      if (!term) return true
      const haystack = [
        order.id,
        order.profile?.full_name,
        order.payment_method,
        ...(order.items || []).map((item) => item.course?.title),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(term)
    })
  }, [orders, search, status])

  const totals = useMemo(() => {
    const paid = orders.filter((order) => order.status === 'paid')
    return {
      revenue: paid.reduce((sum, order) => sum + (order.total_amount || 0), 0),
      paid: paid.length,
      pending: orders.filter((order) => order.status === 'pending').length,
    }
  }, [orders])

  if (!isAdmin) return null

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
          Sales
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
          Orders
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Review mock payments and update order status.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Revenue', value: formatPrice(totals.revenue) },
          { label: 'Paid orders', value: totals.paid },
          { label: 'Pending', value: totals.pending },
        ].map((item) => (
          <div key={item.label} className="card p-4">
            <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
              {item.label}
            </p>
            <p className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="card space-y-3 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by student, course, order or method…"
            className="input pl-11"
          />
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStatus(item)}
              className={cn('chip capitalize', status === item && 'chip-active')}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {ordersQuery.isLoading ? (
        <div className="skeleton h-80 rounded-2xl" />
      ) : ordersQuery.error ? (
        <ErrorState error={ordersQuery.error} onRetry={ordersQuery.refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title={orders.length === 0 ? 'No orders yet' : 'No matching orders'}
          description={
            orders.length === 0
              ? 'When students enroll in a course, their mock payment will appear here.'
              : 'Try a different search term or status filter.'
          }
        />
      ) : (
        <div className="table-shell">
          <table className="table-base">
            <thead>
              <tr>
                <th>Order</th>
                <th>Student</th>
                <th>Course</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => {
                const method =
                  PAYMENT_METHODS.find((item) => item.id === order.payment_method)
                    ?.name || order.payment_method
                const items = order.items || []
                const firstCourse = items[0]?.course

                return (
                  <tr key={order.id}>
                    <td className="font-mono text-xs text-slate-400">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {order.profile?.full_name || 'Learner'}
                    </td>
                    <td>
                      <p className="max-w-52 truncate text-sm text-slate-600 dark:text-slate-300">
                        {firstCourse?.title || '—'}
                      </p>
                      {items.length > 1 && (
                        <p className="text-[10px] text-slate-400">
                          +{items.length - 1} more
                        </p>
                      )}
                    </td>
                    <td className="text-xs text-slate-500 dark:text-slate-400">
                      {method}
                    </td>
                    <td className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {formatPrice(order.total_amount)}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-bold capitalize',
                            statusStyles[order.status] || statusStyles.pending
                          )}
                        >
                          {order.status}
                        </span>
                        <select
                          value={order.status}
                          onChange={(event) =>
                            updateMutation.mutate({
                              id: order.id,
                              nextStatus: event.target.value,
                            })
                          }
                          disabled={updateMutation.isPending}
                          className="rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-[11px] font-semibold text-slate-600 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                          aria-label={`Update status for order ${order.id.slice(0, 8)}`}
                        >
                          {STATUS_FILTERS.filter((item) => item !== 'all').map(
                            (item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            )
                          )}
                        </select>
                        {updateMutation.isPending &&
                          updateMutation.variables?.id === order.id && (
                            <Loader2 className="size-3.5 animate-spin text-slate-400" />
                          )}
                      </div>
                    </td>
                    <td className="text-xs whitespace-nowrap text-slate-400">
                      {formatDate(order.created_at)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
