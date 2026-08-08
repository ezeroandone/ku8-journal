import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Icon from '@/components/ui/Icon'

const ALLOWED_ROLES = ['editor_in_chief', 'associate_editor', 'section_editor', 'system_admin']

export default async function ReviewerManagementPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || !ALLOWED_ROLES.includes(profile.role)) {
    redirect('/dashboard/author')
  }

  // Fetch all reviewers with their review stats
  const { data: reviewers } = await supabase
    .from('profiles')
    .select('id, full_name, email, institution, h_index_scopus, h_index_google_scholar')
    .eq('role', 'reviewer')
    .order('full_name')

  // Fetch all reviews so we can compute per-reviewer stats
  const { data: reviews } = await supabase
    .from('reviews')
    .select('reviewer_id, status, recommendation')

  // Build stats map
  type ReviewerStats = {
    total: number
    pending: number
    completed: number
    accepted: number
    rejected: number
  }

  const statsMap = new Map<string, ReviewerStats>()

  for (const r of reviews ?? []) {
    const existing = statsMap.get(r.reviewer_id) ?? {
      total: 0, pending: 0, completed: 0, accepted: 0, rejected: 0,
    }
    existing.total++
    if (r.status === 'pending' || r.status === 'invited') existing.pending++
    if (r.status === 'completed' || r.status === 'submitted') existing.completed++
    if (r.recommendation === 'accept' || r.recommendation === 'accept_minor_revisions') existing.accepted++
    if (r.recommendation === 'reject') existing.rejected++
    statsMap.set(r.reviewer_id, existing)
  }

  const totalReviewers = reviewers?.length ?? 0
  const activeReviewers = [...statsMap.entries()].filter(([, s]) => s.pending > 0).length
  const totalReviews = reviews?.length ?? 0
  const completedReviews = (reviews ?? []).filter(
    (r) => r.status === 'completed' || r.status === 'submitted'
  ).length

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Reviewer Management</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Overview of all registered reviewers and their review activity
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Reviewers', value: totalReviewers, icon: 'group', color: 'text-blue-600' },
          { label: 'Active (pending)', value: activeReviewers, icon: 'pending_actions', color: 'text-yellow-600' },
          { label: 'Total Reviews', value: totalReviews, icon: 'rate_review', color: 'text-purple-600' },
          { label: 'Completed', value: completedReviews, icon: 'task_alt', color: 'text-green-600' },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <Icon name={s.icon} size={20} className={`${s.color} mx-auto mb-2`} />
            <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Reviewer table */}
      <div className="card overflow-hidden p-0">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-200">
          <Icon name="group" size={18} className="text-[#196842]" />
          <h2 className="text-sm font-bold text-slate-900">
            All Reviewers ({totalReviewers})
          </h2>
        </div>

        {totalReviewers === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Icon name="group_off" size={36} className="mb-3" />
            <p className="text-sm font-medium">No reviewers registered yet</p>
            <p className="text-xs mt-1">
              Promote users to the reviewer role from{' '}
              <a href="/dashboard/admin/users" className="text-[#196842] underline">
                User Management
              </a>
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#F8FAFC] border-b border-slate-200">
                <tr>
                  {[
                    'Name',
                    'Institution',
                    'Scopus h',
                    'Scholar h',
                    'Total Reviews',
                    'Pending',
                    'Completed',
                    'Accepted',
                    'Rejected',
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reviewers ?? []).map((r) => {
                  const stats = statsMap.get(r.id) ?? {
                    total: 0, pending: 0, completed: 0, accepted: 0, rejected: 0,
                  }
                  return (
                    <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{r.full_name || '—'}</p>
                        <p className="text-[11px] text-slate-400">{r.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-500 max-w-40 truncate">
                        {r.institution ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-[#196842]">
                        {r.h_index_scopus ?? 0}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-[#196842]">
                        {r.h_index_google_scholar ?? 0}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700">
                        {stats.total}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {stats.pending > 0 ? (
                          <span className="badge bg-yellow-50 text-yellow-700 border-yellow-200">
                            {stats.pending}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {stats.completed > 0 ? (
                          <span className="badge bg-green-50 text-green-700 border-green-200">
                            {stats.completed}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {stats.accepted > 0 ? (
                          <span className="badge bg-blue-50 text-blue-700 border-blue-200">
                            {stats.accepted}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {stats.rejected > 0 ? (
                          <span className="badge bg-red-50 text-red-700 border-red-200">
                            {stats.rejected}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
