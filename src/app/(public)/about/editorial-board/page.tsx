import { Metadata } from 'next'
import Image from 'next/image'
import Icon from '@/components/ui/Icon'
import FadeIn from '@/components/ui/FadeIn'
import PageHero from '@/components/ui/PageHero'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Editorial Board' }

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

/** Normalise Supabase join — can return object or 1-element array */
function first<T>(v: T | T[] | null): T | null {
  if (!v) return null
  return Array.isArray(v) ? v[0] ?? null : v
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
    supabase
      .from('site_config')
      .select('value')
      .eq('key', 'hero_editorial_board')
      .single(),
  ])

  const heroBg  = heroConfig?.value ?? '/hero-bg.webp'
  const members = (boardData as unknown as BoardMember[]) ?? []

  // ── Group by board_role ──────────────────────────────────
  const grouped = members.reduce<Record<string, BoardMember[]>>((acc, m) => {
    ;(acc[m.board_role] ??= []).push(m)
    return acc
  }, {})

  const eicMembers      = grouped['Editor-in-Chief']          ?? []
  const deputyMembers   = grouped['Deputy Editor-in-Chief']   ?? grouped['Deputy Editor'] ?? []
  const sectionEditors  = grouped['Section Editor']           ?? []
  const assocEditors    = grouped['Associate Editor']         ?? []
  // Collect any reviewer rows (may not be in editorial_board, but handle if present)
  const reviewerMembers = grouped['Reviewer']                 ?? []

  const leadMembers     = [...eicMembers, ...deputyMembers]

  return (
    <div className="overflow-x-hidden">
      {/* ── Hero ──────────────────────────────────────────── */}
      <PageHero
        eyebrow="About the Journal"
        title="Editorial Board"
        description="Our editorial team comprises distinguished academics with verified h-index credentials, ensuring the highest standard of peer review and academic integrity."
        bgImage={heroBg}
      />

      {/* ── H-index qualification table ───────────────────── */}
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
                  { role: 'Editor-in-Chief',         scopus: 12, google: 15 },
                  { role: 'Deputy Editor-in-Chief',   scopus: 10, google: 12 },
                  { role: 'Section Editor',           scopus: 7,  google: 10 },
                  { role: 'Associate Editor',         scopus: 5,  google: 7  },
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

      {members.length === 0 ? (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <Icon name="group" size={40} className="text-slate-200 mx-auto mb-3" />
          <p className="text-sm text-slate-500">Board members have not been added yet.</p>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 py-14 space-y-20">

          {/* ════════════════════════════════════════════════
              TIER 1 — Editor-in-Chief & Deputy (2 large cards)
          ════════════════════════════════════════════════ */}
          {leadMembers.length > 0 && (
            <section>
              <FadeIn direction="right" className="flex items-center gap-4 mb-8">
                <div className="h-8 w-1 rounded-full bg-[#196842]" />
                <span className="text-[11px] font-bold px-3.5 py-1.5 rounded-full bg-[#196842] text-white">
                  Leadership
                </span>
                <div className="flex-1 h-px bg-slate-100" />
              </FadeIn>

              {/* 2 equal columns, max ~720 px so they look prominent but not too wide */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
                {leadMembers.map((member, i) => {
                  const p    = first(member.profiles)
                  const disc = first(member.disciplines)
                  const isEiC = member.board_role === 'Editor-in-Chief'

                  return (
                    <FadeIn key={member.id} delay={i * 120} direction="up">
                      <div className={`group relative bg-white border-2 rounded-2xl overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ${
                        isEiC
                          ? 'border-[#196842] ring-2 ring-[#196842]/10'
                          : 'border-slate-200 hover:border-[#196842]'
                      }`}>
                        {/* Large portrait area */}
                        <div className="relative h-64 overflow-hidden">
                          {p?.avatar_url ? (
                            <Image
                              src={p.avatar_url}
                              alt={p.full_name}
                              fill
                              sizes="(max-width: 640px) 100vw, 50vw"
                              className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#e8f2ec] to-[#c5dece] flex items-center justify-center">
                              <span className="text-7xl font-black text-[#196842]/30 select-none">
                                {p?.full_name?.charAt(0) ?? '?'}
                              </span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                          {/* Role pill — top left */}
                          <div className="absolute top-3 left-3">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              isEiC
                                ? 'bg-[#196842] text-white'
                                : 'bg-[#196842]/80 text-white'
                            }`}>
                              {member.board_role}
                            </span>
                          </div>

                          {/* H-index — top right */}
                          {p?.h_index_scopus != null && p.h_index_scopus > 0 && (
                            <div className="absolute top-3 right-3">
                              <span className="text-[9px] font-bold bg-black/50 backdrop-blur-sm text-white px-2 py-0.5 rounded-full border border-white/20">
                                h{p.h_index_scopus}
                              </span>
                            </div>
                          )}

                          {/* Name overlay at bottom of image */}
                          <div className="absolute bottom-4 left-4 right-4">
                            <p className="text-white font-extrabold text-lg leading-tight drop-shadow-lg">
                              {p?.full_name}
                            </p>
                            {p?.institution && (
                              <p className="text-white/75 text-xs mt-0.5">{p.institution}</p>
                            )}
                          </div>
                        </div>

                        {/* Card body */}
                        <div className="p-5">
                          {disc?.name && (
                            <p className="text-xs text-[#196842] font-semibold mb-2">{disc.name}</p>
                          )}
                          {member.bio && (
                            <p className="text-xs text-slate-500 leading-relaxed line-clamp-4">{member.bio}</p>
                          )}

                          {/* H-index bar */}
                          <div className="flex gap-3 mt-4 pt-4 border-t border-slate-100">
                            <div className="flex-1 text-center">
                              <p className="text-[9px] text-slate-400 uppercase tracking-wide font-semibold">Scopus h</p>
                              <p className="text-xl font-extrabold text-[#196842]">{p?.h_index_scopus ?? '—'}</p>
                            </div>
                            <div className="w-px bg-slate-100" />
                            <div className="flex-1 text-center">
                              <p className="text-[9px] text-slate-400 uppercase tracking-wide font-semibold">Scholar h</p>
                              <p className="text-xl font-extrabold text-[#196842]">{p?.h_index_google_scholar ?? '—'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </FadeIn>
                  )
                })}
              </div>
            </section>
          )}

          {/* ════════════════════════════════════════════════
              TIER 2 — Section Editors (4 per row, medium cards)
          ════════════════════════════════════════════════ */}
          {sectionEditors.length > 0 && (
            <section>
              <FadeIn direction="right" className="flex items-center gap-4 mb-8">
                <div className="h-8 w-1 rounded-full bg-[#FEF54B]" />
                <span className="text-[11px] font-bold px-3.5 py-1.5 rounded-full bg-[#FEF54B] text-[#196842]">
                  Section Editors
                </span>
                <div className="flex-1 h-px bg-slate-100" />
                <span className="text-[11px] text-slate-400">
                  {sectionEditors.length} member{sectionEditors.length !== 1 ? 's' : ''}
                </span>
              </FadeIn>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {sectionEditors.map((member, i) => {
                  const p    = first(member.profiles)
                  const disc = first(member.disciplines)

                  return (
                    <FadeIn key={member.id} delay={i * 60} direction="up">
                      <div className="group bg-white border-2 border-slate-200 rounded-2xl overflow-hidden hover:border-[#196842] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                        {/* Medium portrait */}
                        <div className="relative h-40 overflow-hidden">
                          {p?.avatar_url ? (
                            <Image
                              src={p.avatar_url}
                              alt={p.full_name}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                              className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#e8f2ec] to-[#d4eadb] flex items-center justify-center">
                              <span className="text-5xl font-black text-[#196842]/25 select-none">
                                {p?.full_name?.charAt(0) ?? '?'}
                              </span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                          {p?.h_index_scopus != null && p.h_index_scopus > 0 && (
                            <div className="absolute top-2 right-2">
                              <span className="text-[8px] font-bold bg-black/50 backdrop-blur-sm text-white px-1.5 py-0.5 rounded-full border border-white/20">
                                h{p.h_index_scopus}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Body */}
                        <div className="p-4">
                          <p className="text-sm font-bold text-slate-900 leading-snug mb-0.5 line-clamp-2">
                            {p?.full_name}
                          </p>
                          {disc?.name && (
                            <p className="text-[11px] text-[#196842] font-semibold mb-1">{disc.name}</p>
                          )}
                          {p?.institution && (
                            <p className="text-[10px] text-slate-400 leading-snug line-clamp-1">{p.institution}</p>
                          )}
                          {member.bio && (
                            <p className="text-[10px] text-slate-500 mt-2 leading-relaxed line-clamp-2">{member.bio}</p>
                          )}

                          <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
                            <div className="flex-1 text-center">
                              <p className="text-[8px] text-slate-400 uppercase tracking-wide font-semibold">Scopus h</p>
                              <p className="text-base font-extrabold text-[#196842]">{p?.h_index_scopus ?? '—'}</p>
                            </div>
                            <div className="w-px bg-slate-100" />
                            <div className="flex-1 text-center">
                              <p className="text-[8px] text-slate-400 uppercase tracking-wide font-semibold">Scholar h</p>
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
          )}

          {/* ════════════════════════════════════════════════
              TIER 3 — Associate Editors (4 per row, same style)
          ════════════════════════════════════════════════ */}
          {assocEditors.length > 0 && (
            <section>
              <FadeIn direction="right" className="flex items-center gap-4 mb-8">
                <div className="h-8 w-1 rounded-full bg-slate-300" />
                <span className="text-[11px] font-bold px-3.5 py-1.5 rounded-full bg-slate-200 text-slate-700">
                  Associate Editors
                </span>
                <div className="flex-1 h-px bg-slate-100" />
                <span className="text-[11px] text-slate-400">
                  {assocEditors.length} member{assocEditors.length !== 1 ? 's' : ''}
                </span>
              </FadeIn>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {assocEditors.map((member, i) => {
                  const p    = first(member.profiles)
                  const disc = first(member.disciplines)

                  return (
                    <FadeIn key={member.id} delay={i * 60} direction="up">
                      <div className="group bg-white border-2 border-slate-200 rounded-2xl overflow-hidden hover:border-slate-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                        <div className="relative h-40 overflow-hidden">
                          {p?.avatar_url ? (
                            <Image
                              src={p.avatar_url}
                              alt={p.full_name}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                              className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                              <span className="text-5xl font-black text-slate-300 select-none">
                                {p?.full_name?.charAt(0) ?? '?'}
                              </span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                          {p?.h_index_scopus != null && p.h_index_scopus > 0 && (
                            <div className="absolute top-2 right-2">
                              <span className="text-[8px] font-bold bg-black/50 backdrop-blur-sm text-white px-1.5 py-0.5 rounded-full border border-white/20">
                                h{p.h_index_scopus}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="p-4">
                          <p className="text-sm font-bold text-slate-900 leading-snug mb-0.5 line-clamp-2">
                            {p?.full_name}
                          </p>
                          {disc?.name && (
                            <p className="text-[11px] text-slate-500 font-semibold mb-1">{disc.name}</p>
                          )}
                          {p?.institution && (
                            <p className="text-[10px] text-slate-400 leading-snug line-clamp-1">{p.institution}</p>
                          )}

                          <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
                            <div className="flex-1 text-center">
                              <p className="text-[8px] text-slate-400 uppercase tracking-wide font-semibold">Scopus h</p>
                              <p className="text-sm font-extrabold text-slate-700">{p?.h_index_scopus ?? '—'}</p>
                            </div>
                            <div className="w-px bg-slate-100" />
                            <div className="flex-1 text-center">
                              <p className="text-[8px] text-slate-400 uppercase tracking-wide font-semibold">Scholar h</p>
                              <p className="text-sm font-extrabold text-slate-700">{p?.h_index_google_scholar ?? '—'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </FadeIn>
                  )
                })}
              </div>
            </section>
          )}

          {/* ════════════════════════════════════════════════
              TIER 4 — Reviewers (6 per row, text-only cards)
          ════════════════════════════════════════════════ */}
          {reviewerMembers.length > 0 && (
            <section>
              <FadeIn direction="right" className="flex items-center gap-4 mb-8">
                <div className="h-8 w-1 rounded-full bg-blue-300" />
                <span className="text-[11px] font-bold px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Reviewers
                </span>
                <div className="flex-1 h-px bg-slate-100" />
                <span className="text-[11px] text-slate-400">
                  {reviewerMembers.length} member{reviewerMembers.length !== 1 ? 's' : ''}
                </span>
              </FadeIn>

              {/* 6 columns — text only, no avatar */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {reviewerMembers.map((member, i) => {
                  const p    = first(member.profiles)
                  const disc = first(member.disciplines)

                  return (
                    <FadeIn key={member.id} delay={i * 40} direction="up">
                      <div className="bg-white border border-slate-200 rounded-xl p-3 hover:border-blue-300 hover:shadow-sm transition-all duration-200">
                        {/* Initial avatar — small circle */}
                        <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center mb-2.5 mx-auto">
                          <span className="text-sm font-black text-blue-600">
                            {p?.full_name?.charAt(0) ?? '?'}
                          </span>
                        </div>

                        <p className="text-xs font-bold text-slate-900 leading-snug text-center line-clamp-2 mb-1">
                          {p?.full_name}
                        </p>
                        {p?.institution && (
                          <p className="text-[9px] text-slate-400 text-center leading-snug line-clamp-2 mb-2">
                            {p.institution}
                          </p>
                        )}
                        {disc?.name && (
                          <p className="text-[9px] text-blue-600 font-semibold text-center line-clamp-1 mb-2">
                            {disc.name}
                          </p>
                        )}

                        {/* Compact h-index */}
                        <div className="flex justify-center gap-2 mt-auto pt-2 border-t border-slate-100">
                          {p?.h_index_scopus != null && (
                            <span className="text-[9px] text-slate-500">
                              Sc <span className="font-extrabold text-[#196842]">{p.h_index_scopus}</span>
                            </span>
                          )}
                          {p?.h_index_google_scholar != null && (
                            <span className="text-[9px] text-slate-500">
                              GS <span className="font-extrabold text-[#196842]">{p.h_index_google_scholar}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </FadeIn>
                  )
                })}
              </div>
            </section>
          )}

        </div>
      )}

      {/* ── Join CTA ──────────────────────────────────────── */}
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
            href="mailto:journal@ku8.org.ng?subject=Editorial Board Application"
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
