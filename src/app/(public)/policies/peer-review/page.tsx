import Image from 'next/image'
import Icon from '@/components/ui/Icon'
import FadeIn from '@/components/ui/FadeIn'

export const metadata = {
  title: 'Peer Review Process | KU8+ Journal',
  description:
    'Learn about the rigorous double-blind peer review process used by KU8+ International Journal to ensure scholarly quality and integrity.',
}

export default function PeerReviewPage() {
  const steps = [
    {
      icon: 'upload_file',
      title: 'Manuscript Submission',
      desc: 'Authors submit manuscripts via the online portal. An initial completeness and formatting check is conducted by the editorial office within 2–3 business days.',
    },
    {
      icon: 'manage_search',
      title: 'Editorial Desk Review',
      desc: 'The Editor-in-Chief or a Section Editor reviews the submission for scope alignment, originality, and minimum quality standards before sending for peer review.',
    },
    {
      icon: 'rate_review',
      title: 'Double-Blind Peer Review',
      desc: 'At least two independent expert reviewers evaluate the manuscript. Both author and reviewer identities are concealed throughout the process.',
    },
    {
      icon: 'pending_actions',
      title: 'Editorial Decision',
      desc: 'Based on reviewer recommendations, the handling editor makes one of four decisions: Accept, Minor Revision, Major Revision, or Reject.',
    },
    {
      icon: 'edit_note',
      title: 'Revision &amp; Re-review',
      desc: 'Revised manuscripts are assessed against the reviewers\' comments. A second round of review may be requested if major revisions were required.',
    },
    {
      icon: 'verified',
      title: 'Final Acceptance &amp; Production',
      desc: 'Accepted manuscripts are copy-edited, typeset, and assigned a DOI. Authors receive proofs for approval before final publication.',
    },
  ]

  return (
    <main>
      {/* Hero */}
      <section className="relative h-56 md:h-72 flex items-center justify-center overflow-hidden">
        <Image
          src="/hero-bg.webp"
          alt="Peer Review Process"
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-[#0f1e15]/75" />
        <div className="relative z-10 text-center px-4">
          <FadeIn direction="up">
            <span className="inline-flex items-center gap-1.5 bg-[#FEF54B] text-[#0f1e15] text-xs font-bold px-3 py-1 rounded-full mb-4">
              <Icon name="rate_review" size={14} />
              Policy
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">Peer Review Process</h1>
            <p className="text-slate-300 text-sm mt-2">Rigorous. Transparent. Impartial.</p>
          </FadeIn>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-14 space-y-12">

        <FadeIn direction="up">
          <div className="card border-l-4 border-l-[#196842]">
            <div className="flex items-start gap-3">
              <Icon name="info" size={22} className="text-[#196842] mt-0.5 shrink-0" />
              <p className="text-sm text-slate-600 leading-relaxed">
                KU8+ employs a rigorous <strong className="text-slate-800">double-blind peer review</strong> process in which
                both the authors and the reviewers remain anonymous to each other. This approach
                minimises bias and ensures that editorial decisions are based solely on the scientific
                merit and relevance of the work.
              </p>
            </div>
          </div>
        </FadeIn>

        {/* Process steps */}
        <FadeIn direction="up" delay={100}>
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-6">Review Workflow</h2>
            <div className="space-y-4">
              {steps.map((step, i) => (
                <div key={step.title} className="card flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full bg-[#196842] flex items-center justify-center shrink-0 text-white text-xs font-bold">
                    {i + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Icon name={step.icon} size={16} className="text-[#196842]" />
                      <h3 className="text-sm font-semibold text-slate-900"
                        dangerouslySetInnerHTML={{ __html: step.title }}
                      />
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: step.desc }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </FadeIn>

        <FadeIn direction="up" delay={200}>
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Icon name="schedule" size={20} className="text-[#196842]" />
              Timelines
            </h2>
            <div className="card overflow-hidden p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#e8f2ec]">
                    <th className="text-left px-4 py-3 text-xs font-bold text-[#196842] uppercase tracking-wide">Stage</th>
                    <th className="text-left px-4 py-3 text-xs font-bold text-[#196842] uppercase tracking-wide">Target Timeframe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ['Initial editorial check', '2–3 business days'],
                    ['First review cycle', '3–6 weeks'],
                    ['Revision period (authors)', 'Up to 4 weeks (minor) / 8 weeks (major)'],
                    ['Second review cycle (if needed)', '2–3 weeks'],
                    ['Final decision to publication', '2–4 weeks after acceptance'],
                  ].map(([stage, time]) => (
                    <tr key={stage} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-slate-700">{stage}</td>
                      <td className="px-4 py-3 text-slate-500">{time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </FadeIn>

        <FadeIn direction="up" delay={300}>
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Icon name="people" size={20} className="text-[#196842]" />
              Reviewer Responsibilities
            </h2>
            <div className="card text-sm text-slate-600 leading-relaxed space-y-3">
              <p>Reviewers are expected to:</p>
              <ul className="space-y-2">
                {[
                  'Evaluate manuscripts objectively, providing constructive, evidence-based feedback.',
                  'Disclose any conflicts of interest before accepting a review invitation.',
                  'Maintain strict confidentiality of manuscript content and the review process.',
                  'Complete reviews within the agreed timeframe, notifying the editorial office promptly of any delays.',
                  'Refrain from using unpublished information from manuscripts for personal advantage.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Icon name="check_circle" size={15} className="text-[#196842] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </FadeIn>

      </div>
    </main>
  )
}
