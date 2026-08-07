import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Icon from '@/components/ui/Icon'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ doi: string }>
}): Promise<Metadata> {
  const { doi } = await params
  return { title: `Article — ${decodeURIComponent(doi)}` }
}

function CitationBox({ title, authors, doi, journal, year, volume, issue }: {
  title: string; authors: string; doi: string; journal: string; year: number; volume: number; issue: number
}) {
  const apa = `${authors} (${year}). ${title}. ${journal}, ${volume}(${issue}). ${doi}`
  const bibtex = `@article{ku8_${year},\n  title={${title}},\n  author={${authors}},\n  journal={${journal}},\n  volume={${volume}},\n  number={${issue}},\n  year={${year}},\n  doi={${doi}}\n}`
  const ris = `TY  - JOUR\nTI  - ${title}\nAU  - ${authors}\nJO  - ${journal}\nVL  - ${volume}\nIS  - ${issue}\nPY  - ${year}\nDO  - ${doi}\nER  -`

  return (
    <div className="card mt-6">
      <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-4 flex items-center gap-2">
        <Icon name="format_quote" size={16} className="text-[#0F5257]" />
        Cite This Article
      </h3>
      <div className="space-y-4">
        {[
          { label: 'APA 7th', content: apa },
          { label: 'BibTeX', content: bibtex },
          { label: 'RIS', content: ris },
        ].map(({ label, content }) => (
          <details key={label} className="group">
            <summary className="cursor-pointer text-xs font-semibold text-[#0F5257] hover:underline">
              {label}
            </summary>
            <pre className="mt-2 bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-700 whitespace-pre-wrap overflow-x-auto leading-relaxed">
              {content}
            </pre>
          </details>
        ))}
      </div>
    </div>
  )
}

export default async function ArticleReaderPage({
  params,
}: {
  params: Promise<{ doi: string }>
}) {
  const { doi: rawDoi } = await params
  const doi = decodeURIComponent(rawDoi)

  const supabase = await createClient()

  const { data: publication } = await supabase
    .from('publications')
    .select(`
      *,
      manuscripts (
        title, abstract, keywords, discipline_section, article_type,
        profiles (full_name, institution, email)
      )
    `)
    .eq('doi', doi)
    .single()

  if (!publication) notFound()

  const manuscript = Array.isArray(publication.manuscripts)
    ? publication.manuscripts[0]
    : publication.manuscripts

  if (!manuscript) notFound()

  const author = Array.isArray(manuscript.profiles)
    ? manuscript.profiles[0]
    : manuscript.profiles

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500 mb-8">
        <Link href="/" className="hover:text-[#0F5257]">Home</Link>
        <Icon name="chevron_right" size={14} />
        <Link href="/articles/archive" className="hover:text-[#0F5257]">Archive</Link>
        <Icon name="chevron_right" size={14} />
        <span className="text-slate-900 font-medium truncate max-w-xs">{manuscript.title}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Article header */}
          <div className="mb-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="badge bg-green-50 text-green-700 border-green-200 text-[10px]">
                <Icon name="public" size={10} />
                Published
              </span>
              <span className="badge bg-slate-100 text-slate-600 border-slate-200 text-[10px]">
                {manuscript.article_type}
              </span>
              <span className="badge bg-[#e6f0f1] text-[#0F5257] border-[#0F5257]/20 text-[10px]">
                {manuscript.discipline_section}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight mb-4">
              {manuscript.title}
            </h1>

            {author && (
              <div className="flex items-center gap-2 mb-2">
                <Icon name="person" size={16} className="text-slate-400" />
                <span className="text-sm text-slate-700 font-medium">{author.full_name}</span>
                {author.institution && (
                  <span className="text-xs text-slate-400">· {author.institution}</span>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-slate-200 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Icon name="calendar_today" size={13} />
                Published: {new Date(publication.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
              <span className="flex items-center gap-1">
                <Icon name="menu_book" size={13} />
                Vol. {publication.volume}, Issue {publication.issue} ({publication.year})
              </span>
            </div>
          </div>

          {/* DOI badge */}
          <div className="flex items-center gap-2 bg-[#e6f0f1] rounded-lg px-4 py-2.5 mb-8 w-fit">
            <Icon name="link" size={16} className="text-[#0F5257]" />
            <span className="text-xs font-semibold text-[#0F5257]">DOI:</span>
            <a
              href={`https://doi.org/${doi}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-[#0F5257] hover:underline"
            >
              {doi}
            </a>
          </div>

          {/* Abstract */}
          <section className="mb-8">
            <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
              <span className="w-1 h-5 bg-[#0F5257] rounded-full" />
              Abstract
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">{manuscript.abstract}</p>
          </section>

          {/* Keywords */}
          {manuscript.keywords && manuscript.keywords.length > 0 && (
            <section className="mb-8">
              <h2 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <Icon name="label" size={15} className="text-slate-400" />
                Keywords
              </h2>
              <div className="flex flex-wrap gap-2">
                {manuscript.keywords.map((kw: string) => (
                  <Link
                    key={kw}
                    href={`/articles/archive?q=${encodeURIComponent(kw)}`}
                    className="text-xs bg-slate-100 hover:bg-[#e6f0f1] hover:text-[#0F5257] text-slate-600 px-3 py-1 rounded-full transition-colors"
                  >
                    {kw}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* PDF viewer placeholder */}
          {publication.pdf_final_url && (
            <section className="mb-8">
              <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                <span className="w-1 h-5 bg-[#D4AF37] rounded-full" />
                Full Text
              </h2>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <iframe
                  src={publication.pdf_final_url}
                  className="w-full h-150"
                  title="Article PDF"
                />
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:w-72 shrink-0 space-y-4">
          {/* Download */}
          {publication.pdf_final_url && (
            <div className="card">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-3">
                Download
              </h3>
              <a
                href={publication.pdf_final_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full justify-center"
              >
                <Icon name="picture_as_pdf" size={16} />
                Download PDF
              </a>
            </div>
          )}

          {/* Article info */}
          <div className="card">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-3">
              Article Information
            </h3>
            <dl className="space-y-3">
              {[
                { label: 'Volume', value: `${publication.volume}` },
                { label: 'Issue', value: `${publication.issue}` },
                { label: 'Year', value: `${publication.year}` },
                { label: 'Article Type', value: manuscript.article_type },
                { label: 'Discipline', value: manuscript.discipline_section },
              ].map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-[10px] text-slate-400 uppercase tracking-wide">{label}</dt>
                  <dd className="text-xs text-slate-800 font-medium mt-0.5">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Citation */}
          <CitationBox
            title={manuscript.title}
            authors={author?.full_name ?? 'Unknown'}
            doi={doi}
            journal="KU8+ International Journal of Multidisciplinary Studies"
            year={publication.year}
            volume={publication.volume}
            issue={publication.issue}
          />
        </aside>
      </div>
    </div>
  )
}
