import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import StatusBadge from '@/components/ui/StatusBadge'
import Icon from '@/components/ui/Icon'
import { ManuscriptStatus } from '@/types'

const EDITOR_ROLES = ['editor_in_chief', 'associate_editor', 'section_editor', 'editorial_assistant', 'system_admin']

export default async function EditorDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || !EDITOR_ROLES.includes(profile.role)) {
    redirect('/dashboard/author')
  }

  const { data: manuscripts } = await supabase
    .from('manuscripts')
    .select(`
      id, title, status, discipline_section, article_type,
      similarity_index, created_at, updated_at,
      profiles (full_name, email, institution)
    `)
    .order('created_at', { ascending: false })
    .limit(50)

  // Group by status
  const byStatus = (manuscripts ?? []).reduce<Record<string, typeof manuscripts>>(
    (acc, m) => {
      const s = m!.status as string
      if (!acc[s]) acc[s] = []
      acc[s]!.push(m)
      return acc
    },
    {}
  )

  const summary = [
    { label: 'New Submissions', status: 'SUBMITTED', icon: 'inbox', color: 'text-blue-600' },
    { label: 'Initial Review', status: 'UNDER_INITIAL_REVIEW', icon: 'manage_search', color: 'text-yellow-600' },
    { label: 'Peer Review', status: 'UNDER_PEER_REVIEW', icon: 'rate_review', color: 'text-purple-600' },
    { label: 'Awaiting Revision', status: 'REVISION_REQUIRED', icon: 'edit_note', color: 'text-orange-600' },
    { label: 'Pending Payment', status: 'ACCEPTED_PENDING_PAYMENT', icon: 'payments', color: 'text-emerald-600' },
    { label: 'Published', status: 'FIRST_ONLINE', icon: 'public', color: 'text-green-600' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Editorial Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage manuscript workflow and review assignments</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {summary.map((s) => (
          <div key={s.status} className="card text-center">
            <Icon name={s.icon} size={20} className={`${s.color} mx-auto mb-2`} />
            <p className={`text-2xl font-extrabold ${s.color}`}>
              {byStatus[s.status]?.length ?? 0}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Manuscript table */}
      <div className="card overflow-hidden p-0">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">All Manuscripts</h2>
          <span className="text-xs text-slate-500">{manuscripts?.length ?? 0} total</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#F8FAFC] border-b border-slate-200">
              <tr>
                {['ID', 'Title', 'Author', 'Discipline', 'Type', 'Status', 'Similarity', 'Submitted', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(manuscripts ?? []).map((m) => {
                const author = Array.isArray(m!.profiles) ? m!.profiles[0] : m!.profiles
                return (
                  <tr key={m!.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-slate-500">{m!.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-4 py-3 max-w-50">
                      <p className="font-semibold text-slate-900 line-clamp-2 leading-snug">{m!.title}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-medium text-slate-800">{author?.full_name}</p>
                      <p className="text-slate-400 text-[11px]">{author?.institution}</p>
                    </td>
                    <td className="px-4 py-3 max-w-35">
                      <span className="text-slate-600 line-clamp-2">{m!.discipline_section}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">{m!.article_type}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={m!.status as ManuscriptStatus} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      {m!.similarity_index !== null ? (
                        <span className={`font-bold ${m!.similarity_index > 18 ? 'text-red-600' : 'text-green-600'}`}>
                          {m!.similarity_index}%
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                      {new Date(m!.created_at).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Link
                        href={`/dashboard/editor/manuscripts/${m!.id}`}
                        className="btn-secondary text-[11px] py-1 px-2.5"
                      >
                        <Icon name="manage_search" size={13} />
                        Manage
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
