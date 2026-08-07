import Image from 'next/image'
import Icon from '@/components/ui/Icon'
import FadeIn from '@/components/ui/FadeIn'

export const metadata = {
  title: 'Open Access Policy | KU8+ Journal',
  description:
    'KU8+ Journal is fully open access. All articles are freely available immediately upon publication without any subscription or pay-per-view fees.',
}

export default function OpenAccessPage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative h-56 md:h-72 flex items-center justify-center overflow-hidden">
        <Image
          src="/hero-bg.webp"
          alt="Open Access Policy"
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-[#0f1e15]/75" />
        <div className="relative z-10 text-center px-4">
          <FadeIn direction="up">
            <span className="inline-flex items-center gap-1.5 bg-[#FEF54B] text-[#0f1e15] text-xs font-bold px-3 py-1 rounded-full mb-4">
              <Icon name="lock_open" size={14} />
              Policy
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">Open Access Policy</h1>
            <p className="text-slate-300 text-sm mt-2">Free to read. Free to share. Forever.</p>
          </FadeIn>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-14 space-y-10">

        <FadeIn direction="up">
          <div className="card border-l-4 border-l-[#196842]">
            <div className="flex items-start gap-3">
              <Icon name="info" size={22} className="text-[#196842] mt-0.5 shrink-0" />
              <div>
                <h2 className="text-base font-bold text-slate-900 mb-1">Our Commitment</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  KU8+ International Journal of Multidisciplinary Studies is a fully open access
                  journal. All research articles published by KU8+ are made freely and permanently
                  accessible online immediately upon publication, without subscription fees, licensing
                  restrictions, or paywalls of any kind.
                </p>
              </div>
            </div>
          </div>
        </FadeIn>

        <FadeIn direction="up" delay={100}>
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Icon name="gavel" size={20} className="text-[#196842]" />
              Creative Commons Licensing
            </h2>
            <div className="card space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                All articles are published under the <strong className="text-slate-800">Creative Commons Attribution 4.0
                International (CC BY 4.0)</strong> license. This means anyone is free to:
              </p>
              <ul className="space-y-2">
                {[
                  { icon: 'download', text: 'Copy and redistribute the material in any medium or format.' },
                  { icon: 'edit', text: 'Remix, transform, and build upon the material for any purpose, including commercially.' },
                  { icon: 'share', text: 'Share with proper attribution to the original authors and source.' },
                ].map((item) => (
                  <li key={item.icon} className="flex items-start gap-2">
                    <Icon name={item.icon} size={16} className="text-[#196842] mt-0.5 shrink-0" />
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-500 bg-[#e8f2ec] rounded-lg p-3">
                The licensor cannot revoke these freedoms as long as you follow the license terms,
                which require appropriate credit, a link to the license, and indication of any changes made.
              </p>
            </div>
          </section>
        </FadeIn>

        <FadeIn direction="up" delay={200}>
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Icon name="payments" size={20} className="text-[#196842]" />
              Article Processing Charges (APCs)
            </h2>
            <div className="card text-sm text-slate-600 leading-relaxed space-y-3">
              <p>
                To sustain the open access model and cover editorial, production, and archiving costs,
                KU8+ charges a modest Article Processing Charge (APC) upon acceptance of a manuscript.
                This fee is typically borne by the author&apos;s institution, research grant, or funding body.
              </p>
              <p>
                KU8+ offers full or partial APC waivers for authors from low- and middle-income countries
                (as classified by the World Bank) upon request. Waiver eligibility is assessed at the time of
                manuscript acceptance and does not affect editorial decisions.
              </p>
              <div className="flex items-center gap-2 bg-[#fefde8] border border-[#FEF54B] rounded-lg p-3 text-xs">
                <Icon name="info" size={15} className="text-[#b49500] shrink-0" />
                <span className="text-[#6b5900]">Current APC rates are listed on the Author Guidelines page.</span>
              </div>
            </div>
          </section>
        </FadeIn>

        <FadeIn direction="up" delay={300}>
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Icon name="archive" size={20} className="text-[#196842]" />
              Long-Term Preservation
            </h2>
            <div className="card text-sm text-slate-600 leading-relaxed space-y-3">
              <p>
                KU8+ is committed to long-term digital preservation of all published content.
                All articles are assigned a <strong className="text-slate-800">Digital Object Identifier (DOI)</strong> via
                Crossref, ensuring permanent, resolvable links to every publication.
              </p>
              <p>
                In addition, KU8+ deposits content with recognized digital archiving services, including
                CLOCKSS and PKP Preservation Network, to ensure that articles remain accessible
                even in the event of journal discontinuation.
              </p>
            </div>
          </section>
        </FadeIn>

        <FadeIn direction="up" delay={400}>
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Icon name="inventory" size={20} className="text-[#196842]" />
              Self-Archiving &amp; Repository Policy
            </h2>
            <div className="card text-sm text-slate-600 leading-relaxed">
              <p>
                Authors retain copyright and are encouraged to deposit their work in institutional or
                discipline-specific repositories (e.g., PubMed Central, SSRN, institutional repositories)
                at any stage — pre-print, accepted manuscript, or published version of record — without
                embargo. Please include a link to the DOI of the published version.
              </p>
            </div>
          </section>
        </FadeIn>

      </div>
    </main>
  )
}
