import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Icon from '@/components/ui/Icon'
import ReassignReviewerButton from './ReassignReviewerButton'

const ALLOWED_ROLES = [
  'editor_in_chief',
  'deputy_editor_in_chief',
  'editorial_assistant',
  'associate_editor',
  'section_editor',
  'system_admin',
]

const CAN_REASSIGN = ['editor_in_chief', 'deputy_editor_in_chief', 'system_admin']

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

  const canReassign = CAN_REASSIGN.includes(profile.role)

  // Fetch all reviewers
  const { data: reviewers } = await supabase
    .from('profiles')
    .select('id, full_name, email, institution, h_index_scopus, h_index_google_scholar')
    .eq('role', 'reviewer')
    .order('full_name')

  // Fetch all reviews with manuscript title + status so we can show current/last job
  const { data: reviews } = await supabase
    .from('reviews')
    .select(`
      id,
      reviewer_id,
      status,
      recommendation,
      due_date,
      completed_at,
      reassigned_at,
      reassignment_reason,
      created_at,
      manuscript_id,
      manuscripts (id, title, status, discipline_section)
    `)
    .order('created_at', { ascending: false })

  type ReviewRow = {
    id: string
    reviewer_id: string
    status: string
    recommendation: string | null
    due_date: string | null
    completed_at: string | null
    reassigned_at: string | null
    reassignment_reason: string | null
    created_at: string
    manuscript_id: string
    manuscripts: {
      id: string
      title: string
      status: string
      discipline_section: string
    } | null
  }

  const allReviews = (reviews ?? []) as unknown as ReviewRow[]

  // Build per-reviewer stats + current / last review
  type ReviewerStats = {
    total: number
    pending: number
    accepted: number
    completed: number
    declined: number
    current: ReviewRow | null   // most recent active (pending/accepted)
    last: ReviewRow | null      // most recently completed/declined
    history: ReviewRow[]        // all reviews sorted newest first
  }

  const statsMap = new Map<string, ReviewerStats>()

  for (const r of allReviews) {
    const s = statsMap.get(r.reviewer_id) ?? {
      total: 0, pending: 0, accepted: 0, completed: 0, declined: 0,
      current: null, last: null, history: [],
    }

    s.total++
    s.history.push(r)

    if (r.status === 'pending')   s.pending++
    if (r.status === 'accepted')  s.accepted++
    if (r.status === 'completed') s.completed++
    if (r.status === 'declined')  s.declined++

    // Current = most recent still-active review
    if ((r.status === 'pending' || r.status === 'accepted') && !s.current) {
      s.current = r
    }
    // Last completed/declined
    if ((r.status === 'completed' || r.status === 'declined') && !s.last) {
      s.last = r
    }

    statsMap.set(r.reviewer_id, s)
  }

  const totalReviewers   = reviewers?.length ?? 0
  const activeReviewers  = [...statsMap.values()].filter((s) => s.pending > 0 || s.accepted > 0).length
  const totalReviews     = allReviews.length
  const completedReviews = allReviews.filter((r) => r.status === 'completed').length

  // Build reviewer list for the reassign dropdown (pass to client component)
  const reviewerOptions = (reviewers ?? []).map((r) => ({ id: r.id, full_name: r.full_name }))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Reviewer Management</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track reviewer workload, review history, and reassign reviews when needed
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Reviewers', value: totalReviewers, icon: 'group', color: 'text-blue-600' },
          { label: 'Active (working)', value: activeReviewers, icon: 'pending_actions', color: 'text-yellow-600' },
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

      {/* Reviewer cards */}
      {totalReviewers === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-slate-400">
          <Icon name="group_off" size={36} className="mb-3" />
          <p className="text-sm font-medium">No reviewers registered yet</p>
          <p className="text-xs mt-1">
            Invite or promote users to the reviewer role from{' '}
            <Link href="/dashboard/admin/users" className="text-[#196842] underline">
              User Management
            </Link>
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {(reviewers ?? []).map((reviewer) => {
            const stats = statsMap.get(reviewer.id) ?? {
              total: 0, pending: 0, accepted: 0, completed: 0, declined: 0,
              current: null, last: null, history: [],
            }

            const currentManuscript = stats.current?.manuscripts
            const lastManuscript    = stats.last?.manuscripts

            return (
              <div key={reviewer.id} className="card space-y-4">
                {/* Header row */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#e8f2ec] flex items-center justify-center shrink-0 border border-[#196842]/20">
                      <span className="text-sm font-black text-[#196842]">
                        {reviewer.full_name?.charAt(0) ?? '?'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{reviewer.full_name}</p>
                      <p className="text-[11px] text-slate-500">{reviewer.email}</p>
                      {reviewer.institution && (
                        <p className="text-[11px] text-slate-400">{reviewer.institution}</p>
                      )}
                    </div>
                  </div>

                  {/* H-index badges */}
                  <div className="flex gap-3 shrink-0">
                    <div className="text-center">
                      <p className="text-[9px] text-slate-400 uppercase tracking-wide font-semibold">Scopus h</p>
                      <p className="text-base font-extrabold text-[#196842]">{reviewer.h_index_scopus ?? 0}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[9px] text-slate-400 uppercase tracking-wide font-semibold">Scholar h</p>
                      <p className="text-base font-extrabold text-[#196842]">{reviewer.h_index_google_scholar ?? 0}</p>
                    </div>
                  </div>
                </div>

                {/* Stats pills */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Total', val: stats.total, cls: 'bg-slate-100 text-slate-700 border-slate-200' },
                    { label: 'Pending', val: stats.pending, cls: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
                    { label: 'Accepted', val: stats.accepted, cls: 'bg-blue-50 text-blue-700 border-blue-200' },
                    { label: 'Completed', val: stats.completed, cls: 'bg-green-50 text-green-700 border-green-200' },
                    { label: 'Declined', val: stats.declined, cls: 'bg-red-50 text-red-700 border-red-200' },
                  ].map((pill) => (
                    <span key={pill.label} className={`badge ${pill.cls}`}>
                      {pill.label}: {pill.val}
                    </span>
                  ))}
                </div>

                {/* Current assignment */}
                {stats.current && currentManuscript && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                    <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wide mb-1 flex items-center gap-1">
                      <Icon name="pending_actions" size={12} />
                      Currently Reviewing
                    </p>
                    <p className="text-xs font-semibold text-slate-800 leading-snug line-clamp-2">
                      {currentManuscript.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <span className="text-[10px] text-slate-500">
                        {currentManuscript.discipline_section}
                      </span>
                      <span className={`badge text-[9px] ${
                        stats.current.status === 'accepted'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                      }`}>
                        {stats.current.status}
                      </span>
                      {stats.current.due_date && (
                        <span className={`text-[10px] font-semibold ${
                          new Date(stats.current.due_date) < new Date()
                            ? 'text-red-600'
                            : 'text-slate-500'
                        }`}>
                          Due: {new Date(stats.current.due_date).toLocaleDateString('en-GB')}
                          {new Date(stats.current.due_date) < new Date() && ' ⚠ overdue'}
                        </span>
                      )}
                      {/* Reassign button — only for EiC/Deputy/Admin */}
                      {canReassign && (
                        <ReassignReviewerButton
                          reviewId={stats.current.id}
                          manuscriptId={stats.current.manuscript_id}
                          currentReviewerId={reviewer.id}
                          currentReviewerName={reviewer.full_name}
                          manuscriptTitle={currentManuscript.title}
                          reviewerOptions={reviewerOptions}
                        />
                      )}
                    </div>
                    {stats.current.reassigned_at && (
                      <p className="text-[10px] text-orange-600 mt-1 flex items-center gap-1">
                        <Icon name="swap_horiz" size={11} />
                        Reassigned on {new Date(stats.current.reassigned_at).toLocaleDateString('en-GB')}
                        {stats.current.reassignment_reason && ` — ${stats.current.reassignment_reason}`}
                      </p>
                    )}
                  </div>
                )}

                {/* Last completed/declined */}
                {stats.last && lastManuscript && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                      <Icon name="history" size={12} />
                      Last Review
                    </p>
                    <p className="text-xs font-semibold text-slate-700 leading-snug line-clamp-1">
                      {lastManuscript.title}
                    </p>
                    <div className="flex flex-wrap gap-3 mt-1.5">
                      <span className={`badge text-[9px] ${
                        stats.last.status === 'completed'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {stats.last.status}
                      </span>
                      {stats.last.recommendation && (
                        <span className="badge text-[9px] bg-purple-50 text-purple-700 border-purple-200 capitalize">
                          {stats.last.recommendation.replace(/_/g, ' ')}
                        </span>
                      )}
                      {stats.last.completed_at && (
                        <span className="text-[10px] text-slate-500">
                          {new Date(stats.last.completed_at).toLocaleDateString('en-GB')}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Full review history (collapsed) */}
                {stats.history.length > 0 && (
                  <details className="group">
                    <summary className="cursor-pointer text-xs font-semibold text-[#196842] flex items-center gap-1.5 list-none select-none">
                      <Icon name="expand_more" size={16} className="group-open:rotate-180 transition-transform" />
                      View all {stats.history.length} review{stats.history.length > 1 ? 's' : ''}
                    </summary>
                    <div className="mt-3 space-y-2">
                      {stats.history.map((rev) => {
                        const m = Array.isArray(rev.manuscripts) ? rev.manuscripts[0] : rev.manuscripts
                        return (
                          <div key={rev.id} className="flex flex-wrap items-start justify-between gap-2 border border-slate-100 rounded-lg px-3 py-2 hover:bg-slate-50">
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-slate-800 truncate max-w-xs">
                                {m?.title ?? 'Untitled'}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5">{m?.discipline_section}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className={`badge text-[9px] ${
                                rev.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' :
                                rev.status === 'accepted'  ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                rev.status === 'pending'   ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                'bg-red-50 text-red-700 border-red-200'
                              }`}>
                                {rev.status}
                              </span>
                              {rev.recommendation && (
                                <span className="badge text-[9px] bg-purple-50 text-purple-700 border-purple-200 capitalize">
                                  {rev.recommendation.replace(/_/g, ' ')}
                                </span>
                              )}
                              {rev.due_date && (
                                <span className="text-[10px] text-slate-400">
                                  Due {new Date(rev.due_date).toLocaleDateString('en-GB')}
                                </span>
                              )}
                              {m && (
                                <Link
                                  href={`/dashboard/editor/manuscripts/${m.id}`}
                                  className="text-[10px] text-[#196842] hover:underline font-semibold"
                                >
                                  Open →
                                </Link>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </details>
                )}

                {stats.total === 0 && (
                  <p className="text-xs text-slate-400 italic">No reviews assigned yet</p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
