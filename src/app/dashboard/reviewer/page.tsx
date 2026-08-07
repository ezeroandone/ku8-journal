import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Icon from '@/components/ui/Icon'

export default async function ReviewerDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'reviewer') {
    redirect('/dashboard/author')
  }

  const { data: reviews } = await supabase
    .from('reviews')
    .select(`
      *,
      manuscripts (
        id, title, abstract, discipline_section, article_type
      )
    `)
    .eq('reviewer_id', user.id)
    .order('created_at', { ascending: false })

  const pending = reviews?.filter((r) => r.status === 'pending') ?? []
  const active = reviews?.filter((r) => r.status === 'accepted') ?? []
  const completed = reviews?.filter((r) => r.status === 'completed') ?? []

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Reviewer Portal</h1>
        <p className="text-sm text-slate-500 mt-0.5">Double-blind peer review assignments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Pending Invitations', value: pending.length, icon: 'mail', color: 'text-yellow-600' },
          { label: 'Active Reviews', value: active.length, icon: 'rate_review', color: 'text-purple-600' },
          { label: 'Completed', value: completed.length, icon: 'task_alt', color: 'text-green-600' },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <Icon name={s.icon} size={20} className={`${s.color} mx-auto mb-2`} />
            <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Pending invitations */}
      {pending.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Icon name="mail" size={16} className="text-yellow-600" />
            Pending Invitations
          </h2>
          <div className="space-y-4">
            {pending.map((review) => {
              const manuscript = Array.isArray(review.manuscripts) ? review.manuscripts[0] : review.manuscripts
              return (
                <div key={review.id} className="card border-l-4 border-l-yellow-400">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex gap-2 mb-2">
                        <span className="badge bg-yellow-50 text-yellow-700 border-yellow-200 text-[10px]">Invitation Pending</span>
                        {manuscript && (
                          <span className="badge bg-slate-100 text-slate-600 border-slate-200 text-[10px]">{manuscript.discipline_section}</span>
                        )}
                      </div>
                      {/* Anonymous abstract only — title hidden for double-blind */}
                      <p className="text-sm font-semibold text-slate-900 mb-2">
                        [Anonymous Manuscript — {manuscript?.article_type}]
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        {manuscript?.abstract}
                      </p>
                      {review.due_date && (
                        <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
                          <Icon name="event" size={13} />
                          Deadline: {new Date(review.due_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Link
                        href={`/dashboard/reviewer/reviews/${review.id}?action=accept`}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        <Icon name="check" size={13} />
                        Accept
                      </Link>
                      <Link
                        href={`/dashboard/reviewer/reviews/${review.id}?action=decline`}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        <Icon name="close" size={13} />
                        Decline
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Active reviews */}
      {active.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Icon name="rate_review" size={16} className="text-purple-600" />
            Active Reviews
          </h2>
          <div className="space-y-4">
            {active.map((review) => {
              const manuscript = Array.isArray(review.manuscripts) ? review.manuscripts[0] : review.manuscripts
              return (
                <div key={review.id} className="card border-l-4 border-l-purple-400">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <span className="badge bg-purple-50 text-purple-700 border-purple-200 text-[10px] mb-2 block w-fit">Under Review</span>
                      <p className="text-sm font-semibold text-slate-900 mb-1">
                        [Anonymous — {manuscript?.article_type}]
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {manuscript?.abstract}
                      </p>
                    </div>
                    <Link
                      href={`/dashboard/reviewer/reviews/${review.id}`}
                      className="btn-primary text-xs py-1.5 px-3 shrink-0"
                    >
                      <Icon name="edit" size={13} />
                      Submit Review
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Icon name="task_alt" size={16} className="text-green-600" />
            Completed Reviews
          </h2>
          <div className="space-y-3">
            {completed.map((review) => {
              const manuscript = Array.isArray(review.manuscripts) ? review.manuscripts[0] : review.manuscripts
              return (
                <div key={review.id} className="card border-l-4 border-l-green-400 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">[Anonymous — {manuscript?.article_type}]</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 capitalize flex items-center gap-1">
                      <Icon name="check_circle" size={12} className="text-green-500" />
                      Recommendation: {review.recommendation?.replace('_', ' ') ?? '—'}
                    </p>
                  </div>
                  <span className="badge bg-green-50 text-green-700 border-green-200 text-[10px]">Complete</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {!reviews?.length && (
        <div className="card text-center py-16">
          <Icon name="rate_review" size={40} className="text-slate-200 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">No review assignments</p>
          <p className="text-xs text-slate-400 mt-1">You will be notified when manuscripts are assigned to you.</p>
        </div>
      )}
    </div>
  )
}
