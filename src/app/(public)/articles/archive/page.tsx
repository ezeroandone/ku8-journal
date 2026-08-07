import { Metadata } from 'next'
import Link from 'next/link'
import Icon from '@/components/ui/Icon'
import { createClient } from '@/lib/supabase/server'
import { DISCIPLINE_SECTIONS } from '@/types'

export const metadata: Metadata = { title: 'Article Archive' }

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; discipline?: string; year?: string; volume?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('manuscripts')
    .select(`
      id, title, abstract, keywords, discipline_section, article_type, created_at,
      profiles (full_name, institution),
      publications (doi, volume, issue, year, published_at)
    `)
    .eq('status', 'FIRST_ONLINE')
    .order('created_at', { ascending: false })
    .limit(20)

  if (params.q) {
    query = query.or(`title.ilike.%${params.q}%,abstract.ilike.%${params.q}%`)
  }
  if (params.discipline) {
    query = query.eq('discipline_section', params.discipline)
  }

  const { data: articles } = await query

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#196842] mb-2">Articles</p>
        <h1 className="text-3xl font-extrabold text-slate-900">Archive</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar filters */}
        <aside className="lg:w-60 shrink-0">
          <div className="card sticky top-24">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-4">Filter By</h2>

            {/* Search */}
            <form method="get" className="mb-5">
              <label className="label">Keyword / Title</label>
              <div className="relative">
                <Icon name="search" size={16} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="q"
                  defaultValue={params.q ?? ''}
                  className="input pl-8"
                  placeholder="Search…"
                />
              </div>
              {params.discipline && (
                <input type="hidden" name="discipline" value={params.discipline} />
              )}
              <button type="submit" className="btn-primary w-full mt-3 justify-center text-xs py-2">
                Search
              </button>
            </form>

            {/* Discipline filter */}
            <div>
              <label className="label">Discipline</label>
              <div className="space-y-1">
                <Link
                  href={`/articles/archive${params.q ? `?q=${params.q}` : ''}`}
                  className={`block text-xs px-3 py-2 rounded-lg transition-colors ${!params.discipline ? 'bg-[#196842] text-white' : 'text-slate-700 hover:bg-slate-50'}`}
                >
                  All Disciplines
                </Link>
                {DISCIPLINE_SECTIONS.map((d) => (
                  <Link
                    key={d}
                    href={`/articles/archive?discipline=${encodeURIComponent(d)}${params.q ? `&q=${params.q}` : ''}`}
                    className={`block text-xs px-3 py-2 rounded-lg transition-colors leading-snug ${params.discipline === d ? 'bg-[#196842] text-white' : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    {d}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Article list */}
        <div className="flex-1">
          {articles && articles.length > 0 ? (
            <div className="space-y-4">
              {articles.map((article) => {
                const pub = Array.isArray(article.publications) ? article.publications[0] : article.publications
                const author = Array.isArray(article.profiles) ? article.profiles[0] : article.profiles
                return (
                  <article key={article.id} className="card hover:shadow-sm transition-shadow">
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className="badge bg-slate-100 text-slate-600 border-slate-200 text-[10px]">
                        {article.article_type}
                      </span>
                      <span className="badge bg-[#e8f2ec] text-[#196842] border-[#196842]/20 text-[10px]">
                        {article.discipline_section}
                      </span>
                      {pub && (
                        <span className="badge bg-green-50 text-green-700 border-green-200 text-[10px]">
                          Vol. {pub.volume}, Issue {pub.issue} · {pub.year}
                        </span>
                      )}
                    </div>

                    <Link
                      href={pub ? `/article/${encodeURIComponent(pub.doi)}` : '#'}
                      className="text-base font-bold text-slate-900 hover:text-[#196842] transition-colors leading-snug block mb-1"
                    >
                      {article.title}
                    </Link>

                    <p className="text-xs text-slate-500 mb-2">{author?.full_name} · {author?.institution}</p>

                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-3">
                      {article.abstract}
                    </p>

                    {pub?.doi && (
                      <p className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                        <Icon name="link" size={12} />
                        {pub.doi}
                      </p>
                    )}
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="card text-center py-16">
              <Icon name="search_off" size={36} className="text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-500">No articles found</p>
              <p className="text-xs text-slate-400 mt-1">Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
