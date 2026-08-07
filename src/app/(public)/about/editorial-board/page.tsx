import { Metadata } from 'next'
import Image from 'next/image'
import Icon from '@/components/ui/Icon'
import FadeIn from '@/components/ui/FadeIn'
import PageHero from '@/components/ui/PageHero'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Editorial Board' }

const ROLE_ACCENT: Record<string, { pill: string; bar: string }> = {
  'Editor-in-Chief':    { pill: 'bg-[#196842] text-white', bar: 'bg-[#196842]' },
  'Deputy Editor':      { pill: 'bg-[#196842]/80 text-white', bar: 'bg-[#196842]/80' },
  'Editorial Assistant':{ pill: 'bg-slate-700 text-white', bar: 'bg-slate-400' },
  'Section Editor':     { pill: 'bg-[#FEF54B] text-[#196842]', bar: 'bg-[#FEF54B]' },
  'Associate Editor':   { pill: 'bg-slate-200 text-slate-700', bar: 'bg-slate-300' },
}

type BoardMember = {
  id: string
  board_role: string
  bio: string | null
  sort_order: number
  profiles: {
    full_name: string
    institution: string | null
    avatar_url: string | null
    h_index_scopus: number | null
    h_index_google_scholar: number | null
  }
  disciplines: { name: string } | null
}

export default async function EditorialBoardPage() {
  const supabase = await createClient()

  const [{ data: boardData }, { data: heroConfig }] = await Promise.all([
    supabase
      .from('editorial_board')
      .select(`
        id, board_role, bio, sort_order,
        profiles (full_name, institution, avatar_url, h_index_scopus, h_index_google_scholar),
        disciplines (name)
      `)
      .eq('is_active', true)
      .order('sort_order'),
    supabase.from('site_config').select('value').eq('key', 'hero_editorial_board').single(),
  ])

  const heroBg = heroConfig?.value ?? '/hero-bg.webp'
  const members = (boardData as unknown as BoardMember[] ?? [])

  // Group by board_role
  const grouped = members.reduce<Record<string, BoardMember[]>>((acc, m) => {
    if (!acc[m.board_role]) acc[m.board_role] = []
    acc[m.board_role].push(m)
    return acc
  }, {})

  const roleOrder = ['Editor-in-Chief', 'Deputy Editor', 'Editorial Assistant', 'Section Editor', 'Associate Editor']
  const sortedRoles = [
    ...roleOrder.filter((r) => grouped[r]),
    ...Object.keys(grouped).filter((r) => !roleOrder.includes(r)),
  ]

  const isLead = (role: string) => role === 'Editor-in-Chief' || role === 'Deputy Editor'

  return (
    <div className="overflow-x-hidden">
      <PageHero
        eyebrow="About the Journal"
        title="Editorial Board"
        description="Our editorial team comprises distinguished academics with verified h-index credentials, ensuring the highest standard of peer review and academic integrity."
        bgImage={heroBg}
      />

      {/* H-index qualification table */}
      <section className="bg-[#e8f2ec] border-b border-[#196842]/15 py-10 px-4">
        <FadeIn className="max-w-3xl mx-auto" direction="up">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-[#196842] rounded-lg flex items-center justify-center shrink-0">
              <Icon name="workspace_premium" size={16} className="text-[#FEF54B]" />
            </div>
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
              Minimum H-Index Qualifications
            </h2>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-xs">
              <thead className="bg-[#196842] text-white">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold tracking-wide">Role</th>
                  <th className="text-center py-3 px-4 font-semibold tracking-wide">Scopus h</th>
                  <th className="text-center py-3 px-4 font-semibold tracking-wide">Google Scholar h</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { role: 'Editor-in-Chief', scopus: 15, google: 18 },
                  { role: 'Deputy / Associate Editor', scopus: 10, google: 12 },
                  { role: 'Section Editor', scopus: 8, google: 10 },
                  { role: 'Reviewer', scopus: 3, google: 4 },
                ].map((r, i) => (
                  <tr key={r.role} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="py-3 px-4 font-medium text-slate-800">{r.role}</td>
                    <td className="py-3 px-4 text-center font-extrabold text-[#196842] text-sm">{r.scopus}</td>
                    <td className="py-3 px-4 text-center font-extrabold text-[#196842] text-sm">{r.google}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FadeIn>
      </section>

      {/* Dynamic board */}
      {members.length === 0 ? (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <Icon name="group" size={40} className="text-slate-200 mx-auto mb-3" />
          <p className="text-sm text-slate-500">Board members have not been added yet.</p>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-4 py-14 space-y-16">
          {sortedRoles.map((role) => {
            const roleMembers = grouped[role] ?? []
            const accent = ROLE_ACCENT[role] ?? { pill: 'bg-slate-200 text-slate-700', bar: 'bg-slate-300' }

            return (
              <section key={role}>
                <FadeIn direction="right" className="flex items-center gap-4 mb-8">
                  <div className={`h-8 w-1 rounded-full ${accent.bar}`} />
                  <span className={`text-[11px] font-bold px-3.5 py-1.5 rounded-full ${accent.pill}`}>
                    {role}
                  </span>
                  <div className="flex-1 h-px bg-slate-100" />
                  <span className="text-[11px] text-slate-400">
                    {roleMembers.length} member{roleMembers.length > 1 ? 's' : ''}
                  </span>
                </FadeIn>

                <div className={`grid gap-5 ${
                  isLead(role)
                    ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                }`}>
                  {roleMembers.map((member, i) => {
                    const p = Array.isArray(member.profiles) ? member.profiles[0] : member.profiles
                    const disc = Array.isArray(member.disciplines) ? member.disciplines[0] : member.disciplines

                    return (
                      <FadeIn key={member.id} delay={i * 80} direction="up">
                        <div className="group relative bg-white border-2 border-slate-200 rounded-2xl overflow-hidden hover:border-[#196842] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                          {/* Featured image / avatar */}
                          <div className={`relative overflow-hidden ${isLead(role) ? 'h-48' : 'h-36'}`}>
                            {p?.avatar_url ? (
                              <Image
                                src={p.avatar_url}
                                alt={p.full_name}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 25vw, 16vw"
                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full bg-[#e8f2ec] flex items-center justify-center">
                                <span className="text-4xl font-black text-[#196842]">
                                  {p?.full_name?.charAt(0) ?? '?'}
                                </span>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

                            {/* H-index badge */}
                            {p?.h_index_scopus != null && p.h_index_scopus > 0 && (
                              <div className="absolute top-3 right-3">
                                <span className="text-[9px] font-bold bg-black/50 backdrop-blur-sm text-white px-2 py-0.5 rounded-full border border-white/20">
                                  h{p.h_index_scopus}
                                </span>
                              </div>
                            )}

                            {/* Name overlay for lead roles */}
                            {isLead(role) && (
                              <div className="absolute bottom-3 left-3 right-3">
                                <p className="text-white font-extrabold text-base leading-snug drop-shadow">{p?.full_name}</p>
                                <p className="text-white/70 text-[11px] mt-0.5">{p?.institution}</p>
                              </div>
                            )}
                          </div>

                          {/* Card body */}
                          <div className="p-4">
                            {!isLead(role) && (
                              <p className="text-sm font-bold text-slate-900 leading-snug mb-0.5">{p?.full_name}</p>
                            )}
                            <p className="text-[11px] text-[#196842] font-semibold">
                              {disc?.name ?? 'All Disciplines'}
                            </p>
                            {!isLead(role) && p?.institution && (
                              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{p.institution}</p>
                            )}
                            {member.bio && (
                              <p className="text-[11px] text-slate-500 mt-2 leading-relaxed line-clamp-2">{member.bio}</p>
                            )}

                            <div className="flex gap-3 mt-3 pt-3 border-t border-slate-100">
                              <div className="flex-1 text-center">
                                <p className="text-[9px] text-slate-400 uppercase tracking-wide font-semibold">Scopus h</p>
                                <p className="text-base font-extrabold text-[#196842]">{p?.h_index_scopus ?? '—'}</p>
                              </div>
                              <div className="w-px bg-slate-100" />
                              <div className="flex-1 text-center">
                                <p className="text-[9px] text-slate-400 uppercase tracking-wide font-semibold">Scholar h</p>
                                <p className="text-base font-extrabold text-[#196842]">{p?.h_index_google_scholar ?? '—'}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}

      {/* Join CTA */}
      <section className="relative py-16 px-4 overflow-hidden">
        <Image src="/academic-study.webp" alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-[#196842]/90" />
        <FadeIn direction="up" className="relative z-10 max-w-2xl mx-auto text-center">
          <Icon name="person_add" size={32} className="text-[#FEF54B] mx-auto mb-4" />
          <h2 className="text-2xl font-extrabold text-white mb-3">Join Our Editorial Team</h2>
          <p className="text-green-200 text-sm leading-relaxed mb-6">
            Are you an accomplished researcher with a verified h-index? We invite qualified academics to apply as reviewers, section editors, or associate editors.
          </p>
          <a
            href="mailto:editor@ku8journal.edu.ng?subject=Editorial Board Application"
            className="inline-flex items-center gap-2 bg-[#FEF54B] text-[#196842] font-bold px-6 py-3 rounded-xl text-sm hover:bg-yellow-300 transition-colors"
          >
            <Icon name="mail" size={18} />
            Apply to Join
          </a>
        </FadeIn>
      </section>
    </div>
  )
}
