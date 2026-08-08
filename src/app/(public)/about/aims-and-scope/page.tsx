import { Metadata } from 'next'
import Icon from '@/components/ui/Icon'
import FadeIn from '@/components/ui/FadeIn'
import PageHero from '@/components/ui/PageHero'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Aims & Scope' }

export default async function AimsAndScopePage() {
  const supabase = await createClient()

  const [{ data: disciplines }, { data: heroConfig }] = await Promise.all([
    supabase.from('disciplines').select('id, name, icon, topics').eq('is_active', true).order('sort_order'),
    supabase.from('site_config').select('value').eq('key', 'hero_aims_scope').single(),
  ])

  const heroBg = heroConfig?.value ?? '/hero-bg.webp'

  return (
    <div>
      <PageHero
        eyebrow="About the Journal"
        title="Aims & Scope"
        description="We publish rigorous, peer-reviewed research across ten broad academic disciplines, advancing multidisciplinary knowledge through open access publishing."
        bgImage={heroBg}
      />

      <div className="max-w-5xl mx-auto px-4 py-14">

        {/* Mission cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-14">
          {[
            { icon: 'travel_explore', title: 'Global Reach', desc: 'Welcoming contributions from researchers across all continents.' },
            { icon: 'verified', title: 'Rigorous Peer Review', desc: 'Double-blind review by qualified subject matter experts.' },
            { icon: 'lock_open', title: 'Open Access', desc: 'All published articles are freely accessible worldwide under CC-BY 4.0.' },
          ].map((item, i) => (
            <FadeIn key={item.title} delay={i * 100} direction="up">
              <div className="card flex flex-col gap-3 hover:shadow-sm transition-shadow">
                <div className="w-10 h-10 bg-[#e8f2ec] rounded-lg flex items-center justify-center">
                  <Icon name={item.icon} size={20} className="text-[#196842]" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>

        {/* Article types */}
        <FadeIn direction="up" className="mb-14">
          <h2 className="text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
            <Icon name="description" size={22} className="text-[#196842]" />
            Article Types Accepted
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { type: 'Original Research', limit: '3,000–8,000 words', icon: 'science' },
              { type: 'Review Article', limit: '5,000–10,000 words', icon: 'menu_book' },
              { type: 'Short Communication', limit: '1,500–3,000 words', icon: 'chat_bubble' },
              { type: 'Case Study', limit: '2,000–5,000 words', icon: 'cases' },
            ].map((a, i) => (
              <FadeIn key={a.type} delay={i * 80} direction="up">
                <div className="card border-l-4 border-l-[#196842] p-4 hover:shadow-sm transition-shadow">
                  <Icon name={a.icon} size={18} className="text-[#196842] mb-2" />
                  <p className="text-sm font-bold text-slate-900">{a.type}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{a.limit}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </FadeIn>

        {/* Dynamic disciplines */}
        <div>
          <FadeIn direction="up" className="mb-8">
            <h2 className="text-xl font-extrabold text-slate-900 mb-2 flex items-center gap-2">
              <Icon name="category" size={22} className="text-[#196842]" />
              Disciplinary Coverage
            </h2>
            <p className="text-sm text-slate-500 max-w-2xl">
              The journal operates across {disciplines?.length ?? 10} thematic sections, each overseen by a Section Editor and a panel of Associate Editors with verified h-index credentials.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(disciplines ?? []).map((disc, idx) => (
              <FadeIn key={disc.id} delay={idx * 40} direction="up">
                <details className="group card hover:shadow-sm transition-shadow h-full">
                  <summary className="flex items-center justify-between cursor-pointer list-none gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 bg-[#e8f2ec] rounded-xl flex items-center justify-center shrink-0">
                        <Icon name={disc.icon} size={18} className="text-[#196842]" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-[#196842] uppercase tracking-wide block">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-sm font-semibold text-slate-900 leading-snug">{disc.name}</span>
                      </div>
                    </div>
                    <Icon name="expand_more" size={18} className="text-slate-400 group-open:rotate-180 transition-transform shrink-0" />
                  </summary>
                  {disc.topics && disc.topics.length > 0 && (
                    <ul className="mt-4 space-y-1.5 pl-3 border-t border-slate-100 pt-4">
                      {disc.topics.map((topic: string) => (
                        <li key={topic} className="text-xs text-slate-600 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#196842] shrink-0" />
                          {topic}
                        </li>
                      ))}
                    </ul>
                  )}
                </details>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
