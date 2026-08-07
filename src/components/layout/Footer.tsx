import Link from 'next/link'
import Image from 'next/image'
import Icon from '@/components/ui/Icon'

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-400">
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="lg:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <Image
              src="/ku8-logo.webp"
              alt="KU8+ Journal Logo"
              width={32}
              height={32}
              className="rounded-lg object-contain"
            />
            <span className="text-white font-bold text-sm">KU8+ Journal</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-500 mb-4">
            KU8+ International Journal of Multidisciplinary Studies — peer-reviewed, open-access, DOI-registered academic publishing.
          </p>
          <div className="flex gap-2">
            {['e-ISSN: 0000-0000', 'p-ISSN: 0000-0001'].map((s) => (
              <span key={s} className="text-[10px] border border-slate-700 rounded px-2 py-1 text-slate-500">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Journal */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-4">Journal</p>
          <ul className="space-y-2.5">
            {[
              { label: 'Aims & Scope', href: '/about/aims-and-scope' },
              { label: 'Editorial Board', href: '/about/editorial-board' },
              { label: 'Author Guidelines', href: '/submissions/guidelines' },
              { label: 'Article Archive', href: '/articles/archive' },
              { label: 'First Online', href: '/articles/first-online' },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-xs hover:text-white transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Policies */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-4">Policies</p>
          <ul className="space-y-2.5">
            {[
              { label: 'Open Access Policy', href: '/policies/open-access' },
              { label: 'Peer Review Process', href: '/policies/peer-review' },
              { label: 'Ethics & Misconduct', href: '/policies/ethics' },
              { label: 'Copyright Policy', href: '/policies/copyright' },
              { label: 'Privacy Policy', href: '/policies/privacy' },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-xs hover:text-white transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Indexing */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-4">Indexed In</p>
          <div className="flex flex-wrap gap-2">
            {['DOAJ', 'Crossref', 'Google Scholar', 'AJOL', 'BASE', 'ROAD'].map((index) => (
              <span
                key={index}
                className="text-[10px] border border-slate-700 rounded px-2 py-1 text-slate-400 hover:border-[#FEF54B] hover:text-[#FEF54B] transition-colors cursor-default"
              >
                {index}
              </span>
            ))}
          </div>
          <div className="mt-6">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-3">Contact</p>
            <a href="mailto:editor@ku8journal.edu.ng" className="text-xs hover:text-white transition-colors flex items-center gap-1">
              <Icon name="mail" size={14} />
              editor@ku8journal.edu.ng
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 px-4 py-5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px] text-slate-600">
            © {new Date().getFullYear()} KU8+ International Journal. All rights reserved.
          </p>
          <p className="text-[11px] text-slate-600">
            DOI prefix: <span className="text-slate-400">10.1000/ku8</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
