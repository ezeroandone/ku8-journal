import Image from 'next/image'
import Icon from '@/components/ui/Icon'
import FadeIn from '@/components/ui/FadeIn'

export const metadata = {
  title: 'Copyright Policy | KU8+ Journal',
  description:
    'Authors retain copyright of their work published in KU8+ Journal under a Creative Commons CC BY 4.0 license.',
}

export default function CopyrightPage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative h-56 md:h-72 flex items-center justify-center overflow-hidden">
        <Image src="/hero-bg.webp" alt="Copyright Policy" fill sizes="100vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-[#0f1e15]/75" />
        <div className="relative z-10 text-center px-4">
          <FadeIn direction="up">
            <span className="inline-flex items-center gap-1.5 bg-[#FEF54B] text-[#0f1e15] text-xs font-bold px-3 py-1 rounded-full mb-4">
              <Icon name="copyright" size={14} />
              Policy
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">Copyright Policy</h1>
            <p className="text-slate-300 text-sm mt-2">Authors retain rights. Knowledge belongs to everyone.</p>
          </FadeIn>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-14 space-y-10">

        <FadeIn direction="up">
          <div className="card border-l-4 border-l-[#196842]">
            <div className="flex items-start gap-3">
              <Icon name="info" size={22} className="text-[#196842] mt-0.5 shrink-0" />
              <p className="text-sm text-slate-600 leading-relaxed">
                KU8+ International Journal operates under an <strong className="text-slate-800">author-retains-copyright</strong>{' '}
                model. Upon acceptance, authors grant KU8+ a non-exclusive license to publish and
                distribute the work, but retain all other intellectual property rights.
              </p>
            </div>
          </div>
        </FadeIn>

        <FadeIn direction="up" delay={100}>
          <section className="card space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Icon name="gavel" size={18} className="text-[#196842]" />
              License Terms
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              All articles published in KU8+ are licensed under the{' '}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#196842] font-semibold hover:underline"
              >
                Creative Commons Attribution 4.0 International (CC BY 4.0)
              </a>{' '}
              license. Under this license, third parties are free to share and adapt the material for
              any purpose — including commercially — provided appropriate credit is given, the license
              is linked, and any changes are indicated.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {[
                { icon: 'share', label: 'Share', desc: 'Copy and redistribute in any medium or format.' },
                { icon: 'edit', label: 'Adapt', desc: 'Remix, transform, and build upon the material.' },
                { icon: 'person', label: 'Attribute', desc: 'Give appropriate credit to the original authors.' },
              ].map((item) => (
                <div key={item.label} className="bg-[#e8f2ec] rounded-lg p-4 text-center">
                  <Icon name={item.icon} size={24} className="text-[#196842] mb-2" />
                  <p className="text-xs font-bold text-slate-800 mb-1">{item.label}</p>
                  <p className="text-[11px] text-slate-500">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </FadeIn>

        <FadeIn direction="up" delay={200}>
          <section className="card space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Icon name="assignment_ind" size={18} className="text-[#196842]" />
              Author Rights &amp; Responsibilities
            </h2>
            <ul className="space-y-2 text-sm text-slate-600">
              {[
                'Authors retain the copyright to their work and grant KU8+ a perpetual, non-exclusive publication license.',
                'Authors may post the accepted manuscript or published PDF to any repository or personal/institutional website without embargo.',
                'Authors must ensure they hold the rights to all content included in their submission, including figures, tables, and data.',
                'Third-party material (e.g., previously published figures) must be reproduced with appropriate permission and attribution.',
                'Authors are responsible for obtaining any necessary permissions before submission.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Icon name="check_circle" size={15} className="text-[#196842] mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </FadeIn>

        <FadeIn direction="up" delay={300}>
          <section className="card space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Icon name="copyright" size={18} className="text-[#196842]" />
              Journal Copyright
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              The compilation of articles, journal layout, branding, and editorial content are
              copyright © KU8+ International Journal. Individual articles are copyright of their
              respective authors. Unauthorised reproduction of journal design elements for commercial
              purposes is prohibited.
            </p>
          </section>
        </FadeIn>

        <FadeIn direction="up" delay={400}>
          <section className="card space-y-3 bg-[#fefde8] border-[#FEF54B]">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Icon name="contact_support" size={18} className="text-[#b49500]" />
              Copyright Enquiries
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              For questions regarding copyright, permissions to reproduce published content, or
              to report a suspected copyright infringement, please contact the editorial office at{' '}
              <a href="mailto:editor@ku8journal.edu.ng" className="text-[#196842] font-semibold hover:underline">
                editor@ku8journal.edu.ng
              </a>.
            </p>
          </section>
        </FadeIn>

      </div>
    </main>
  )
}
