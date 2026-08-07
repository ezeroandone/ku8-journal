import { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Icon from '@/components/ui/Icon'

export const metadata: Metadata = { title: 'First Online Articles' }

export default async function FirstOnlinePage() {
  const supabase = await createClient()

  const { data: publications } = await supabase
    .from('publications')
    .select(`
      *,
      manuscripts (
        title, abstract, keywords, discipline_section, article_type,
        profiles (full_name, institution)
      )
    `)
    .eq('is_first_online', true)
    .order('published_at', { ascending: false })
    .limit(20)

  return (
    <div className="max-w-5xl mx-auto px-4 py-14">
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <span className="badge bg-green-50 text-green-700 border-green-200 text-[10px]">
            <Icon name="public" size={10} />
            Continuous Publication
          </span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-3">First Online</h1>
        <p className="text-sm text-slate-500 max-w-xl leading-relaxed">
          Articles published ahead of issue compilation. These articles have been fully peer-reviewed, edited, and assigned permanent DOIs.
        </p>
      </div>

      {publications && publications.length > 0 ? (
        <div className="space-y-5">
          {publications.map((pub) => {
            const manuscript = Array.isArray(pub.manuscripts) ? pub.manuscripts[0] : pub.manuscripts
            const author = Array.isArray(manuscript?.profiles) ? manuscript.profiles[0] : manuscript?.profiles
            return (
              <article key={pub.id} className="card hover:shadow-sm transition-shadow">
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="badge bg-green-50 text-green-700 border-green-200 text-[10px]">
                    <Icon name="fiber_new" size={10} />
                    First Online
                  </span>
                  {manuscript && (
                    <>
                      <span className="badge bg-slate-100 text-slate-600 border-slate-200 text-[10px]">{manuscript.article_type}</span>
                      <span className="badge bg-[#e8f2ec] text-[#196842] border-[#196842]/20 text-[10px]">{manuscript.discipline_section}</span>
                    </>
                  )}
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 ml-auto">
                    <Icon name="calendar_today" size={11} />
                    {new Date(pub.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>

                <Link
                  href={`/article/${encodeURIComponent(pub.doi)}`}
                  className="text-lg font-bold text-slate-900 hover:text-[#196842] transition-colors leading-snug block mb-2"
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
          <Icon name="public" size={40} className="text-slate-200 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">No articles published yet</p>
          <p className="text-xs text-slate-400 mt-1">Check back soon for our inaugural publications.</p>
        </div>
      )}
    </div>
  )
}
