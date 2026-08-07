import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import StatusBadge from '@/components/ui/StatusBadge'
import ManuscriptTimeline from '@/components/dashboard/ManuscriptTimeline'
import Icon from '@/components/ui/Icon'
import { ManuscriptStatus } from '@/types'

export default async function AuthorDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: manuscripts } = await supabase
    .from('manuscripts')
    .select(`*, publications (doi, volume, issue, year)`)
    .eq('author_id', user.id)
    .order('created_at', { ascending: false })

  const stats = {
    total: manuscripts?.length ?? 0,
    published: manuscripts?.filter((m) => m.status === 'FIRST_ONLINE').length ?? 0,
    underReview: manuscripts?.filter((m) => m.status === 'UNDER_PEER_REVIEW').length ?? 0,
    revisions: manuscripts?.filter((m) => m.status === 'REVISION_REQUIRED').length ?? 0,
  }

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Manuscripts</h1>
          <p className="text-sm text-slate-500 mt-0.5">Track and manage your submissions</p>
        </div>
        <Link href="/dashboard/author/submit" className="btn-primary">
          <Icon name="upload_file" size={16} />
          New Submission
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Submissions', value: stats.total, icon: 'description', color: 'text-slate-700' },
          { label: 'Published', value: stats.published, icon: 'public', color: 'text-green-600' },
          { label: 'Under Review', value: stats.underReview, icon: 'rate_review', color: 'text-purple-600' },
          { label: 'Awaiting Revision', value: stats.revisions, icon: 'edit_note', color: 'text-orange-600' },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <Icon name={s.icon} size={22} className={`${s.color} mx-auto mb-2`} />
            <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Manuscripts list */}
      {manuscripts && manuscripts.length > 0 ? (
        <div className="space-y-5">
          {manuscripts.map((manuscript) => {
            const pub = Array.isArray(manuscript.publications)
              ? manuscript.publications[0]
              : manuscript.publications
            const status = manuscript.status as ManuscriptStatus
            const isPendingPayment = status === 'ACCEPTED_PENDING_PAYMENT'

            return (
              <div key={manuscript.id} className="card">
                {/* Top row */}
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-slate-900 leading-snug mb-1">
                      {manuscript.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      ID: <span className="font-mono">{manuscript.id.slice(0, 8).toUpperCase()}</span>
                      {' · '}
                      Submitted {new Date(manuscript.created_at).toLocaleDateString('en-GB')}
                      {' · '}
                      {manuscript.article_type}
                    </p>
                  </div>
                  <StatusBadge status={status} />
                </div>

                {/* Timeline */}
                <div className="mb-4 overflow-hidden">
                  <ManuscriptTimeline status={status} />
                </div>

                {/* Info row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Icon name="category" size={13} />
                      {manuscript.discipline_section}
                    </span>
                    {pub && (
                      <span className="flex items-center gap-1 text-[#196842] font-mono">
                        <Icon name="link" size={13} />
                        {pub.doi}
                      </span>
                    )}
                    {manuscript.similarity_index !== null && (
                      <span className={`flex items-center gap-1 ${manuscript.similarity_index > 18 ? 'text-red-600 font-semibold' : 'text-slate-500'}`}>
                        <Icon name="plagiarism" size={13} />
                        Similarity: {manuscript.similarity_index}%
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {pub && (
                      <Link
                        href={`/article/${encodeURIComponent(pub.doi)}`}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        <Icon name="open_in_new" size={13} />
                        View Article
                      </Link>
                    )}
                    {status === 'REVISION_REQUIRED' && (
                      <Link
                        href={`/dashboard/author/manuscripts/${manuscript.id}/revise`}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        <Icon name="edit" size={13} />
                        Submit Revision
                      </Link>
                    )}
                    {isPendingPayment && (
                      <Link
                        href={`/dashboard/author/manuscripts/${manuscript.id}/pay`}
                        className="inline-flex items-center gap-1.5 bg-[#FEF54B] text-[#0F172A] font-bold px-4 py-1.5 rounded-lg text-xs hover:bg-[#e6dc00] transition-colors"
                      >
                        <Icon name="payments" size={14} />
                        Pay APC
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="card text-center py-16">
          <Icon name="description" size={40} className="text-slate-200 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">No submissions yet</p>
          <p className="text-xs text-slate-400 mt-1 mb-6">Upload your first manuscript to get started.</p>
          <Link href="/dashboard/author/submit" className="btn-primary inline-flex">
            <Icon name="upload_file" size={16} />
            Submit Manuscript
          </Link>
        </div>
      )}
    </div>
  )
}
