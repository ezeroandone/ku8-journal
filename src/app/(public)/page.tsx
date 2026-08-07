import Link from 'next/link'
import Image from 'next/image'
import Icon from '@/components/ui/Icon'
import FadeIn from '@/components/ui/FadeIn'
import { createClient } from '@/lib/supabase/server'

const INDEXING = [
  { name: 'DOAJ', desc: 'Directory of Open Access Journals', icon: 'verified' },
  { name: 'Crossref', desc: 'DOI Registration Agency', icon: 'link' },
  { name: 'Google Scholar', desc: 'Academic Search Index', icon: 'school' },
  { name: 'AJOL', desc: 'African Journals Online', icon: 'public' },
]

const STATS = [
  { label: 'Articles Published', value: '850+', icon: 'article' },
  { label: 'Citations', value: '4,200+', icon: 'format_quote' },
  { label: 'Countries', value: '38', icon: 'public' },
  { label: 'Avg. Review Time', value: '21 days', icon: 'schedule' },
]

const SAMPLE_ARTICLES = [
  {
    id: 1,
    title: 'Machine Learning Applications in Agricultural Yield Prediction: A Systematic Review',
    authors: 'A. O. Adeyemi, B. S. Usman',
    discipline: 'Agricultural & Environmental Sciences',
    type: 'Review',
    doi: '10.1000/ku8.2026.001',
    date: '2026-01-05',
    img: '/research-lab.webp',
  },
  {
    id: 2,
    title: 'Socioeconomic Determinants of Healthcare Access in Sub-Saharan Africa',
    authors: 'C. N. Okafor, D. F. Musa',
    discipline: 'Biological & Health Sciences',
    type: 'Original Research',
    doi: '10.1000/ku8.2026.002',
    date: '2026-01-10',
    img: '/academic-study.webp',
  },
  {
    id: 3,
    title: 'Digital Transformation in Nigerian Higher Education Institutions Post-COVID-19',
    authors: 'E. K. Adeleke, F. A. Lawal',
    discipline: 'Education & Humanities',
    type: 'Short Communication',
    doi: '10.1000/ku8.2026.003',
    date: '2026-01-15',
    img: '/hero-bg.webp',
  },
]

export default async function HomePage() {
  const supabase = await createClient()
  const { data: disciplines } = await supabase
    .from('disciplines')
    .select('id, name, icon, color_from, color_to')
    .eq('is_active', true)
    .order('sort_order')
  return (
    <div className="overflow-x-hidden">

      {/* ═══════════════════════════════════════════════════
          HERO
      ═══════════════════════════════════════════════════ */}
      <section className="relative py-28 px-4 overflow-hidden min-h-130 flex items-center">
        <Image
          src="/hero-bg.webp"
          alt="Academic research background"
          fill
          sizes="100vw"
          className="object-cover object-center scale-105"
          priority
          quality={80}
        />
        <div className="absolute inset-0 bg-black/65" />
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />

        <div className="max-w-4xl mx-auto text-center relative z-10 w-full">
          <span className="animate-fade-in inline-flex items-center gap-1.5 bg-[#FEF54B]/20 border border-[#FEF54B]/40 text-[#FEF54B] text-[11px] font-semibold tracking-widest uppercase rounded-full px-3.5 py-1.5 mb-6">
            <Icon name="verified" size={13} />
            Peer-Reviewed · Open Access
          </span>
          <h1 className="animate-fade-up delay-100 text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-4 tracking-tight">
            KU8+ International Journal of{' '}
            <span className="text-[#FEF54B]">Multidisciplinary Studies</span>
          </h1>
          <p className="animate-fade-up delay-200 text-green-100 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Advancing knowledge across disciplines through rigorous peer review, open access publishing, and DOI-registered permanent archiving.
          </p>
          <div className="animate-fade-up delay-300 max-w-2xl mx-auto">
            <form action="/articles/archive" method="get">
              <div className="flex gap-2 bg-white rounded-xl p-1.5 shadow-2xl shadow-black/40">
                <div className="flex-1 flex items-center gap-2 px-3">
                  <Icon name="search" size={20} className="text-slate-400 shrink-0" />
                  <input
                    name="q"
                    type="text"
                    placeholder="Search by title, author, keyword, or DOI…"
                    className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent py-2"
                    aria-label="Search manuscripts"
                  />
                </div>
                <button type="submit" className="btn-primary text-sm px-5 py-2.5 rounded-lg shrink-0">
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          STATS — white band, subtle shadow separates from hero
      ═══════════════════════════════════════════════════ */}
      <section className="bg-white shadow-sm relative z-10">
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-0 divide-x divide-slate-100">
          {STATS.map((s, i) => (
            <FadeIn key={s.label} delay={i * 80} direction="up" className="text-center px-6 py-2">
              <div className="w-10 h-10 bg-[#e8f2ec] rounded-xl flex items-center justify-center mx-auto mb-3">
                <Icon name={s.icon} size={20} className="text-[#196842]" />
              </div>
              <p className="text-2xl font-extrabold text-[#196842]">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          CURRENT ISSUE BANNER — light green tint
      ═══════════════════════════════════════════════════ */}
      <section className="bg-[#e8f2ec] border-y border-[#196842]/15 py-5 px-4">
        <FadeIn className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4" direction="none">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#196842] flex items-center justify-center shrink-0">
              <Icon name="menu_book" size={22} className="text-[#FEF54B]" />
            </div>
            <div>
              <p className="text-[10px] text-[#196842] uppercase tracking-widest font-bold">Now Available</p>
              <p className="text-sm font-bold text-slate-900">Volume 1, Issue 1 · January–June 2026</p>
            </div>
          </div>
          <Link href="/articles/current" className="btn-primary text-xs gap-1.5">
            Browse Issue <Icon name="arrow_forward" size={15} />
          </Link>
        </FadeIn>
      </section>

      {/* ═══════════════════════════════════════════════════
          FIRST ONLINE — dark green bg for strong contrast break
      ═══════════════════════════════════════════════════ */}
      <section className="bg-[#0f2d1c] py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="flex items-end justify-between mb-10 gap-4 flex-wrap" direction="up">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-[#FEF54B]/15 text-[#FEF54B] text-[10px] font-bold tracking-widest uppercase rounded-full px-3 py-1 mb-3">
                <Icon name="fiber_new" size={12} />
                Continuous Publication
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">First Online Articles</h2>
            </div>
            <Link href="/articles/first-online" className="inline-flex items-center gap-1.5 text-xs text-[#FEF54B] font-semibold hover:underline shrink-0">
              View all <Icon name="arrow_forward" size={14} />
            </Link>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SAMPLE_ARTICLES.map((article, i) => (
              <FadeIn key={article.id} delay={i * 120} direction="up">
                <Link
                  href={`/article/${encodeURIComponent(article.doi)}`}
                  className="group flex flex-col bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 hover:border-[#FEF54B]/30 transition-all duration-300"
                >
                  {/* Featured image */}
                  <div className="relative h-44 overflow-hidden">
                    <Image
                      src={article.img}
                      alt={article.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="text-[10px] font-bold bg-[#FEF54B] text-[#196842] px-2 py-0.5 rounded-full">
                        {article.type}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <span className="text-[10px] text-white/70">{article.date}</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-[10px] text-[#FEF54B]/80 font-semibold mb-2 uppercase tracking-wide">
                      {article.discipline}
                    </p>
                    <h3 className="text-sm font-bold text-white leading-snug mb-2 line-clamp-2 group-hover:text-[#FEF54B] transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-xs text-white/50 mb-4">{article.authors}</p>
                    <p className="text-[10px] text-white/30 font-mono mt-auto">{article.doi}</p>
                  </div>
                </Link>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          10 DISCIPLINARY TRACKS — white bg
      ═══════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center mb-12" direction="up">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#196842] mb-2">Scope</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
              {disciplines?.length ?? 10} Disciplinary Tracks
            </h2>
            <div className="h-1 w-12 bg-[#FEF54B] rounded-full mx-auto mb-4" />
            <p className="text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
              Rigorous research across ten academic disciplines, welcoming submissions from authors worldwide.
            </p>
          </FadeIn>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {(disciplines ?? []).map((discipline, i) => (
              <FadeIn key={discipline.id} delay={i * 50} direction="up">
                <Link
                  href={`/articles/archive?discipline=${encodeURIComponent(discipline.name)}`}
                  className={`group flex flex-col gap-3 p-5 rounded-2xl bg-linear-to-br ${discipline.color_from} ${discipline.color_to} border-2 border-slate-200 hover:border-[#196842] hover:shadow-md transition-all duration-200`}
                >
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-200 flex items-center justify-center group-hover:shadow-md transition-shadow">
                    <Icon name={discipline.icon} size={20} className="text-[#196842]" />
                  </div>
                  <p className="text-xs font-bold text-slate-800 leading-snug group-hover:text-[#196842] transition-colors">
                    {discipline.name}
                  </p>
                  <span className="text-[10px] text-slate-500 group-hover:text-[#196842] flex items-center gap-0.5 mt-auto transition-colors font-medium">
                    Browse <Icon name="arrow_forward" size={11} />
                  </span>
                </Link>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          INDEXING — very light grey to break from white
      ═══════════════════════════════════════════════════ */}
      <section className="bg-slate-50 border-y border-slate-200 py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <FadeIn direction="up" className="text-center mb-10">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Indexed & Archived In
            </p>
          </FadeIn>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {INDEXING.map((idx, i) => (
              <FadeIn key={idx.name} delay={i * 80} direction="up">
                <div className="flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border border-slate-200 hover:border-[#196842]/30 hover:shadow-sm transition-all group">
                  <div className="w-10 h-10 bg-[#e8f2ec] rounded-xl flex items-center justify-center group-hover:bg-[#196842] transition-colors">
                    <Icon name={idx.icon} size={20} className="text-[#196842] group-hover:text-white transition-colors" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-extrabold text-slate-800 tracking-tight">{idx.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{idx.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          CTA — full-bleed image with overlay, flush to footer
      ═══════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden min-h-105">
        {/* Full background image */}
        <Image
          src="/academic-study.webp"
          alt="Academic study environment"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[#196842]/88" />

        {/* Decorative image inset — top-right */}
        <div className="absolute top-0 right-0 w-72 h-full hidden lg:block">
          <Image
            src="/research-lab.webp"
            alt="Research laboratory"
            fill
            sizes="288px"
            className="object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#196842] to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-20 flex flex-col lg:flex-row items-center gap-12 justify-between">
          <FadeIn direction="right" className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 bg-[#FEF54B]/20 border border-[#FEF54B]/30 text-[#FEF54B] text-[10px] font-bold tracking-widest uppercase rounded-full px-3 py-1 mb-5">
              <Icon name="edit_document" size={12} />
              Open for Submissions
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 leading-tight">
              Ready to Publish<br />Your Research?
            </h2>
            <p className="text-green-200 text-sm leading-relaxed mb-8 max-w-md">
              Join a global network of scholars. Submit your manuscript and benefit from our rapid double-blind peer review, open access publishing, and permanent DOI archiving.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard/author"
                className="inline-flex items-center gap-2 bg-[#FEF54B] text-[#196842] font-bold px-7 py-3.5 rounded-xl text-sm hover:bg-yellow-300 transition-colors shadow-lg shadow-black/20"
              >
                <Icon name="upload_file" size={18} />
                Submit Manuscript
              </Link>
              <Link
                href="/submissions/guidelines"
                className="inline-flex items-center gap-2 border border-white/30 bg-white/10 backdrop-blur-sm text-white font-semibold px-7 py-3.5 rounded-xl text-sm hover:bg-white/20 transition-colors"
              >
                <Icon name="description" size={18} />
                Author Guidelines
              </Link>
            </div>
          </FadeIn>

          {/* Floating stat cards */}
          <div className="grid grid-cols-2 gap-4 shrink-0">
            {[
              { icon: 'schedule', label: 'Review Time', value: '21 days', sub: 'average' },
              { icon: 'public', label: 'Open Access', value: '100%', sub: 'free to read' },
              { icon: 'verified', label: 'DOI Registered', value: 'Crossref', sub: 'permanent link' },
              { icon: 'groups', label: 'Global Authors', value: '38+', sub: 'countries' },
            ].map((card, i) => (
              <FadeIn key={card.label} delay={200 + i * 80} direction="up">
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 text-center hover:bg-white/15 transition-colors">
                  <Icon name={card.icon} size={20} className="text-[#FEF54B] mx-auto mb-2" />
                  <p className="text-base font-extrabold text-white">{card.value}</p>
                  <p className="text-[10px] text-green-200 font-semibold uppercase tracking-wide">{card.label}</p>
                  <p className="text-[10px] text-white/40 mt-0.5">{card.sub}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
