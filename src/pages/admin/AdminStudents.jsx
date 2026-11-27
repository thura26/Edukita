import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, ShieldCheck, Users } from 'lucide-react'
import { toast } from 'sonner'
import Avatar from '../../components/Avatar'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../contexts/AuthContext'
import { fetchAdminStudents, updateProfileRole } from '../../lib/api'
import { cn, errorMessage, formatDate } from '../../lib/utils'

export default function AdminStudents() {
  const { user, isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')

  const studentsQuery = useQuery({
    queryKey: ['admin', 'students'],
    queryFn: fetchAdminStudents,
  })

  const students = studentsQuery.data || []

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => updateProfileRole(id, role),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'students'] })
      toast.success('Student role updated')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return students
    return students.filter(
      (student) =>
        student.full_name?.toLowerCase().includes(term) ||
        student.role?.toLowerCase().includes(term)
    )
  }, [students, search])

  const adminCount = students.filter((student) => student.role === 'admin').length
  const totalEnrollments = students.reduce(
    (sum, student) => sum + student.enrollmentCount,
    0
  )

  if (!isAdmin) return null

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
          Community
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
          Students
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Everyone learning on EduKita and their enrollment activity.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatCard icon={Users} label="Accounts" value={students.length} tone="brand" />
        <StatCard
          icon={ShieldCheck}
          label="Admins"
          value={adminCount}
          tone="amber"
        />
        <StatCard
          icon={Users}
          label="Enrollments"
          value={totalEnrollments}
          tone="emerald"
        />
      </div>

      <div className="card p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or role…"
            className="input pl-11"
          />
        </div>
      </div>

      {studentsQuery.isLoading ? (
        <div className="skeleton h-80 rounded-2xl" />
      ) : studentsQuery.error ? (
        <ErrorState error={studentsQuery.error} onRetry={studentsQuery.refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={students.length === 0 ? 'No students yet' : 'No matching students'}
          description={
            students.length === 0
              ? 'Students appear here automatically after signing up.'
              : 'Try a different search term.'
          }
        />
      ) : (
        <div className="table-shell">
          <table className="table-base">
            <thead>
              <tr>
                <th>Student</th>
                <th>Role</th>
                <th>Enrolled</th>
                <th>Joined</th>
                <th className="text-right">Access</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student) => {
                const isSelf = student.id === user?.id
                return (
                  <tr key={student.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={student.avatar_url}
                          name={student.full_name}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                            {student.full_name || 'Learner'}
                            {isSelf && (
                              <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[9px] font-bold text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                                You
                              </span>
                            )}
                          </p>
                          <p className="font-mono text-[10px] text-slate-400">
                            {student.id.slice(0, 8)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[10px] font-bold capitalize',
                          student.role === 'admin'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        )}
                      >
                        {student.role}
                      </span>
                    </td>
                    <td className="text-xs text-slate-500 dark:text-slate-400">
                      {student.enrollmentCount}{' '}
                      {student.enrollmentCount === 1 ? 'course' : 'courses'}
                    </td>
                    <td className="text-xs whitespace-nowrap text-slate-400">
                      {formatDate(student.created_at)}
                    </td>
                    <td>
                      <div className="flex justify-end">
                        <select
                          value={student.role}
                          onChange={(event) =>
                            roleMutation.mutate({
                              id: student.id,
                              role: event.target.value,
                            })
                          }
                          disabled={
                            isSelf ||
                            (roleMutation.isPending &&
                              roleMutation.variables?.id === student.id)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-600 focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                          aria-label={`Change role for ${student.full_name || 'student'}`}
                        >
                          <option value="student">Student</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-slate-400">
        You cannot change your own role. Use{' '}
        <code className="rounded bg-slate-100 px-1 py-0.5 dark:bg-slate-800">
          supabase/set_admin.sql
        </code>{' '}
        to promote the main admin account.
      </p>
    </div>
  )
}
