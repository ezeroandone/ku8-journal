import Image from 'next/image'
import Icon from '@/components/ui/Icon'
import FadeIn from '@/components/ui/FadeIn'

export const metadata = {
  title: 'Ethics & Publication Misconduct | KU8+ Journal',
  description:
    'KU8+ Journal upholds the highest standards of publication ethics, following COPE guidelines on authorship, plagiarism, data integrity, and conflicts of interest.',
}

export default function EthicsPage() {
  const sections = [
    {
      icon: 'verified_user',
      title: 'Authorship Criteria',
      content: `All listed authors must have made a substantial intellectual contribution to the work — including conception, design, data collection, analysis, interpretation, or manuscript drafting. Listing individuals who do not meet these criteria (guest or gift authorship), or omitting qualifying contributors (ghost authorship), constitutes a breach of publication ethics. All authors must approve the final manuscript and agree to be accountable for the work.`,
    },
    {
      icon: 'plagiarism',
      title: 'Plagiarism & Originality',
      content: `All submitted manuscripts are screened for plagiarism using industry-standard detection tools. Submissions must present original work that has not been published elsewhere and is not under concurrent consideration by another journal. Extensive self-plagiarism (duplication of the authors\' own previously published work) is also considered a violation. A similarity index above 15% will trigger editorial scrutiny.`,
    },
    {
      icon: 'data_usage',
      title: 'Data Integrity & Fabrication',
      content: `Authors must ensure that data reported in their manuscripts are accurate and have not been fabricated, falsified, or selectively omitted to support a desired conclusion. Raw data and research materials should be retained for at least five years post-publication. KU8+ encourages authors to make underlying data openly available in recognised repositories.`,
    },
    {
      icon: 'balance',
      title: 'Conflicts of Interest',
      content: `All authors, reviewers, and editors must disclose any financial, personal, or professional relationships that could be perceived as influencing the objectivity of the research or the review process. Undisclosed conflicts of interest may result in retraction or correction of the published work.`,
    },
    {
      icon: 'policy',
      title: 'Research Involving Human Subjects',
      content: `Studies involving human participants must have been approved by a recognised ethics committee or institutional review board. Authors must confirm that informed consent was obtained from all participants and that the research was conducted in accordance with the Declaration of Helsinki. Identifying patient information must not be disclosed without written consent.`,
    },
    {
      icon: 'remove_circle',
      title: 'Retraction & Correction Policy',
      content: `If a published article is found to contain significant errors, fabricated data, or breaches of ethics, KU8+ will issue a retraction notice linked to the original article. Minor errors that do not affect conclusions may be addressed via a published correction or erratum. Retractions and corrections are handled transparently and remain permanently associated with the original article record.`,
    },
  ]

  return (
    <main>
      {/* Hero */}
      <section className="relative h-56 md:h-72 flex items-center justify-center overflow-hidden">
        <Image src="/hero-bg.webp" alt="Ethics & Misconduct" fill sizes="100vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-[#0f1e15]/75" />
        <div className="relative z-10 text-center px-4">
          <FadeIn direction="up">
            <span className="inline-flex items-center gap-1.5 bg-[#FEF54B] text-[#0f1e15] text-xs font-bold px-3 py-1 rounded-full mb-4">
              <Icon name="gavel" size={14} />
              Policy
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">Ethics &amp; Misconduct</h1>
            <p className="text-slate-300 text-sm mt-2">Integrity in every stage of scholarly publishing.</p>
          </FadeIn>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-14 space-y-8">

        <FadeIn direction="up">
          <div className="card border-l-4 border-l-[#196842]">
            <div className="flex items-start gap-3">
              <Icon name="info" size={22} className="text-[#196842] mt-0.5 shrink-0" />
              <p className="text-sm text-slate-600 leading-relaxed">
                KU8+ International Journal is committed to upholding the highest standards of publication
                ethics and takes all possible measures against publication malpractice. Our policies are
                based on the guidelines of the <strong className="text-slate-800">Committee on Publication Ethics (COPE)</strong>.
              </p>
            </div>
          </div>
        </FadeIn>

        {sections.map((section, i) => (
          <FadeIn key={section.title} direction="up" delay={i * 80}>
            <div className="card">
              <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Icon name={section.icon} size={18} className="text-[#196842]" />
                {section.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{section.content}</p>
            </div>
          </FadeIn>
        ))}

        <FadeIn direction="up" delay={500}>
          <div className="card bg-[#e8f2ec] border-[#196842]/20">
            <div className="flex items-start gap-3">
              <Icon name="contact_support" size={22} className="text-[#196842] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">Report a Concern</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Suspected cases of research or publication misconduct should be reported to the editorial
                  office at{' '}
                  <a href="mailto:editor@ku8journal.edu.ng" className="text-[#196842] font-semibold hover:underline">
                    editor@ku8journal.edu.ng
                  </a>
                  . All reports will be handled confidentially and investigated in accordance with COPE guidelines.
                </p>
              </div>
            </div>
          </div>
        </FadeIn>

      </div>
    </main>
  )
}
