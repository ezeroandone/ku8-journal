import Image from 'next/image'
import Icon from '@/components/ui/Icon'
import FadeIn from '@/components/ui/FadeIn'

export const metadata = {
  title: 'Privacy Policy | KU8+ Journal',
  description:
    'KU8+ Journal Privacy Policy — how we collect, use, and protect personal data in accordance with applicable data protection regulations.',
}

export default function PrivacyPage() {
  const sections = [
    {
      icon: 'person_search',
      title: 'Information We Collect',
      content: [
        'Account registration data: name, email address, institutional affiliation, and role.',
        'Manuscript submission data: author details, co-author information, and manuscript files.',
        'Usage data: IP address, browser type, pages visited, and actions performed within the portal.',
        'Communications: emails and messages sent to the editorial office.',
        'Payment data: transaction references processed via our third-party payment gateway (we do not store card details).',
      ],
    },
    {
      icon: 'manage_search',
      title: 'How We Use Your Information',
      content: [
        'Processing manuscript submissions and managing the peer review workflow.',
        'Communicating editorial decisions, revision requests, and publication notices.',
        'Creating and managing user accounts and dashboard access.',
        'Sending service-related notifications (e.g., submission confirmations, review invitations).',
        'Improving our platform through anonymised usage analytics.',
        'Complying with legal obligations and enforcing our policies.',
      ],
    },
    {
      icon: 'share',
      title: 'Information Sharing',
      content: [
        'Peer reviewers receive anonymised manuscript content; no personal author details are shared without consent.',
        'We may share data with trusted service providers (e.g., Supabase, Crossref, payment processors) solely to operate the journal.',
        'We do not sell, rent, or trade personal information to third parties for marketing purposes.',
        'We may disclose information if required by law or to protect the rights and safety of the journal and its users.',
      ],
    },
    {
      icon: 'security',
      title: 'Data Security',
      content: [
        'Personal data is stored on secure, encrypted servers hosted by Supabase.',
        'All data transmissions use HTTPS/TLS encryption.',
        'Access to personal data is restricted to authorised journal staff on a need-to-know basis.',
        'We conduct regular security reviews and apply timely software updates.',
        'In the event of a data breach, affected users will be notified in accordance with applicable law.',
      ],
    },
    {
      icon: 'verified_user',
      title: 'Your Rights',
      content: [
        'Access: request a copy of the personal data we hold about you.',
        'Rectification: ask us to correct inaccurate or incomplete data.',
        'Erasure: request deletion of your personal data, subject to legal retention obligations.',
        'Portability: request your data in a machine-readable format.',
        'Objection: object to processing of your data for certain purposes.',
        'Withdrawal of consent: where processing is based on consent, you may withdraw it at any time.',
      ],
    },
  ]

  return (
    <main>
      {/* Hero */}
      <section className="relative h-56 md:h-72 flex items-center justify-center overflow-hidden">
        <Image src="/hero-bg.webp" alt="Privacy Policy" fill sizes="100vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-[#0f1e15]/75" />
        <div className="relative z-10 text-center px-4">
          <FadeIn direction="up">
            <span className="inline-flex items-center gap-1.5 bg-[#FEF54B] text-[#0f1e15] text-xs font-bold px-3 py-1 rounded-full mb-4">
              <Icon name="privacy_tip" size={14} />
              Policy
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">Privacy Policy</h1>
            <p className="text-slate-300 text-sm mt-2">How we handle and protect your personal data.</p>
          </FadeIn>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-14 space-y-8">

        <FadeIn direction="up">
          <div className="card border-l-4 border-l-[#196842]">
            <div className="flex items-start gap-3">
              <Icon name="info" size={22} className="text-[#196842] mt-0.5 shrink-0" />
              <p className="text-sm text-slate-600 leading-relaxed">
                This Privacy Policy explains how KU8+ International Journal of Multidisciplinary Studies
                (&quot;KU8+&quot;, &quot;we&quot;, &quot;us&quot;) collects, uses, and safeguards your personal information when you
                use our platform. By registering or submitting a manuscript, you agree to the practices
                described here.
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
              <ul className="space-y-2 text-sm text-slate-600">
                {section.content.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Icon name="check_circle" size={15} className="text-[#196842] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>
        ))}

        <FadeIn direction="up" delay={500}>
          <div className="card space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Icon name="cake" size={18} className="text-[#196842]" />
              Cookies
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              KU8+ uses essential cookies to maintain user sessions and portal functionality.
              We do not use advertising or cross-site tracking cookies. You may disable cookies
              in your browser settings, but doing so may affect portal functionality.
            </p>
          </div>
        </FadeIn>

        <FadeIn direction="up" delay={560}>
          <div className="card space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Icon name="update" size={18} className="text-[#196842]" />
              Policy Updates
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We may update this Privacy Policy periodically to reflect changes in our practices or
              legal requirements. The date of the most recent revision will be noted at the top of this
              page. Continued use of our platform following notification of changes constitutes acceptance.
            </p>
          </div>
        </FadeIn>

        <FadeIn direction="up" delay={620}>
          <div className="card bg-[#e8f2ec] border-[#196842]/20 space-y-2">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Icon name="contact_support" size={18} className="text-[#196842]" />
              Contact Our Data Controller
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              To exercise any of your rights, or if you have questions about this policy, contact us at{' '}
              <a href="mailto:editor@ku8journal.edu.ng" className="text-[#196842] font-semibold hover:underline">
                editor@ku8journal.edu.ng
              </a>
              . We aim to respond within 30 days.
            </p>
          </div>
        </FadeIn>

      </div>
    </main>
  )
}
