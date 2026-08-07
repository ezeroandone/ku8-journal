import { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Icon from '@/components/ui/Icon'

export const metadata: Metadata = { title: 'Current Issue' }

export default async function CurrentIssuePage() {
  const supabase = await createClient()

  // Get the latest volume/issue from publications
  const { data: latest } = await supabase
    .from('publications')
    .select('volume, issue, year')
    .order('year', { ascending: false })
    .order('volume', { ascending: false })
    .order('issue', { ascending: false })
    .limit(1)
    .single()

  const volume = latest?.volume ?? 1
  const issue = latest?.issue ?? 1
  const year = latest?.year ?? new Date().getFullYear()

  const { data: publications } = await supabase
    .from('publications')
    .select(`
      *,
      manuscripts (
        title, abstract, keywords, discipline_section, article_type,
        profiles (full_name, institution)
      )
    `)
    .eq('volume', volume)
    .eq('issue', issue)
    .order('published_at', { ascending: true })

  return (
    <div className="max-w-5xl mx-auto px-4 py-14">
      {/* Issue header */}
      <div className="bg-[#196842] rounded-2xl p-8 mb-10 text-white">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FEF54B] mb-2">
          Current Issue
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">
          Volume {volume}, Issue {issue}
        </h1>
        <p className="text-green-200 text-sm">
          {year} · KU8+ International Journal of Multidisciplinary Studies
        </p>
        <div className="flex flex-wrap gap-4 mt-6 text-sm">
          <span className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
            <Icon name="article" size={16} className="text-[#FEF54B]" />
            {publications?.length ?? 0} Articles
          </span>
          <span className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
            <Icon name="public" size={16} className="text-[#FEF54B]" />
            Open Access
          </span>
          <span className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
            <Icon name="link" size={16} className="text-[#FEF54B]" />
            DOI Registered
          </span>
        </div>
      </div>

      {publications && publications.length > 0 ? (
        <div className="space-y-5">
          {publications.map((pub) => {
            const manuscript = Array.isArray(pub.manuscripts) ? pub.manuscripts[0] : pub.manuscripts
            const author = Array.isArray(manuscript?.profiles) ? manuscript.profiles[0] : manuscript?.profiles
            return (
              <article key={pub.id} className="card hover:shadow-sm transition-shadow">
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="badge bg-slate-100 text-slate-600 border-slate-200 text-[10px]">
                    {manuscript?.article_type}
                  </span>
                  <span className="badge bg-[#e8f2ec] text-[#196842] border-[#196842]/20 text-[10px]">
                    {manuscript?.discipline_section}
                  </span>
                </div>

                <Link
                  href={`/article/${encodeURIComponent(pub.doi)}`}
                  className="text-base font-bold text-slate-900 hover:text-[#196842] transition-colors leading-snug block mb-2"
                >
                  {manuscript?.title}
                </Link>

                <p className="text-xs text-slate-500 mb-3">
                  {author?.full_name}
                  {author?.institution && <span> · {author.institution}</span>}
                </p>

                <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-4">
                  {manuscript?.abstract}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <span className="text-[11px] font-mono text-[#196842] flex items-center gap-1">
                    <Icon name="link" size={13} />
                    {pub.doi}
                  </span>
                  <Link
                    href={`/article/${encodeURIComponent(pub.doi)}`}
                    className="text-xs text-[#196842] font-semibold hover:underline flex items-center gap-1"
                  >
                    Read Article <Icon name="arrow_forward" size={13} />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="card text-center py-16">
          <Icon name="menu_book" size={40} className="text-slate-200 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">No articles in this issue yet</p>
          <p className="text-xs text-slate-400 mt-1 mb-6">
            Articles are added as they complete peer review and payment.
          </p>
          <Link href="/articles/first-online" className="btn-primary inline-flex text-xs">
            <Icon name="public" size={15} />
            Browse First Online Articles
          </Link>
        </div>
      )}
    </div>
  )
}
