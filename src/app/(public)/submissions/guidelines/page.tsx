import { Metadata } from 'next'
import Link from 'next/link'
import Icon from '@/components/ui/Icon'

export const metadata: Metadata = { title: 'Author Guidelines' }

const SECTIONS = [
  {
    icon: 'description',
    title: 'Manuscript Formatting',
    items: [
      'File format: Microsoft Word (.docx) or LaTeX (.zip). Do not submit PDF.',
      'Font: Times New Roman 12pt (body), 14pt bold (title).',
      'Line spacing: Double-spaced throughout, including references.',
      'Margins: 2.54 cm (1 inch) on all sides.',
      'Page numbers: Bottom-centre on all pages.',
      'Maximum file size: 20 MB.',
    ],
  },
  {
    icon: 'format_list_numbered',
    title: 'Article Structure',
    items: [
      'Title Page (title, all authors, affiliations, ORCID IDs, corresponding author contact).',
      'Abstract: 150–250 words. Structured: Background, Methods, Results, Conclusion.',
      'Keywords: 5–8 terms, avoid repeating the title.',
      'Introduction → Materials & Methods → Results → Discussion → Conclusion → Acknowledgements → References.',
      'Word counts: Original Research (3,000–8,000), Review (5,000–10,000), Short Comm. (1,500–3,000), Case Study (2,000–5,000). Excludes references and abstract.',
    ],
  },
  {
    icon: 'format_quote',
    title: 'Citation & Referencing (APA 7th Edition)',
    items: [
      'In-text: (Author, Year) or Author (Year). Use "&" for two authors. "et al." for 3+ authors.',
      'Reference list: Alphabetically ordered. DOI must be included where available.',
      'Journal Article: Author, A. B., & Author, C. D. (Year). Title. Journal Name, Vol(Issue), pp–pp. https://doi.org/...',
      'Book: Author, A. B. (Year). Title of book (Edition). Publisher.',
      'Website: Author, A. B. (Year). Title. Retrieved from https://www.example.com',
      'Minimum 30 references for original research; minimum 50 for reviews.',
    ],
  },
  {
    icon: 'plagiarism',
    title: 'Originality & Plagiarism',
    items: [
      'All submissions are screened using iThenticate / Turnitin before peer review.',
      'Maximum acceptable similarity index: 18% (excluding reference list and direct quotes).',
      'Manuscripts exceeding 18% similarity are automatically rejected without peer review.',
      'Authors warrant that the submitted work is original and not under simultaneous consideration elsewhere.',
    ],
  },
  {
    icon: 'payments',
    title: 'Article Processing Charge (APC)',
    items: [
      'APC is charged ONLY after a manuscript has been accepted following peer review.',
      'Domestic authors (Nigeria): ₦50,000.',
      'International authors: $50 USD.',
      'Payment gateway: SeerBit (Card, Bank Transfer, USSD, Mobile Money).',
      'No submission fee is charged. APC waivers are available for authors from low-income countries — contact the editor.',
    ],
  },
  {
    icon: 'how_to_reg',
    title: 'Author Responsibilities',
    items: [
      'All listed authors must have made substantial contributions to conception, design, data acquisition/analysis, or drafting.',
      'Corresponding author is responsible for all communication and must have an ORCID iD.',
      'Ethical approval must be obtained and documented for studies involving human subjects or animals.',
      'Data availability statement must be included.',
      'Conflict of interest disclosure is mandatory.',
    ],
  },
]

export default function GuidelinesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-14">
      <div className="mb-12">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#196842] mb-2">Submissions</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">Author Guidelines</h1>
        <div className="h-1 w-16 bg-[#FEF54B] rounded-full mb-6" />
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
          Please read these guidelines carefully before submitting your manuscript. Submissions that do not conform to these requirements will be returned without review.
        </p>
      </div>

      {/* Quick download */}
      <div className="bg-[#e8f2ec] border border-[#196842]/20 rounded-xl p-5 mb-12 flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
        <div className="flex items-center gap-3">
          <Icon name="download" size={24} className="text-[#196842]" />
          <div>
            <p className="text-sm font-bold text-slate-900">Download Manuscript Template</p>
            <p className="text-xs text-slate-500">Pre-formatted .docx template with APA 7th edition styles.</p>
          </div>
        </div>
        <Link href="/files/KU8_Manuscript_Template.docx" className="btn-primary text-xs shrink-0">
          Download Template
        </Link>
      </div>

      {/* Guidelines sections */}
      <div className="space-y-8">
        {SECTIONS.map((section, idx) => (
          <div key={section.title} className="card">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-[#e8f2ec] flex items-center justify-center shrink-0">
                <Icon name={section.icon} size={18} className="text-[#196842]" />
              </div>
              <div>
                <span className="text-[11px] text-[#FEF54B] font-bold">0{idx + 1}</span>
                <h2 className="text-base font-bold text-slate-900">{section.title}</h2>
              </div>
            </div>
            <ul className="space-y-2.5">
              {section.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Icon name="check_circle" size={14} className="text-[#196842] mt-0.5 shrink-0" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Submit CTA */}
      <div className="mt-12 text-center bg-[#196842] rounded-2xl p-10">
        <h2 className="text-xl font-extrabold text-white mb-2">Ready to Submit?</h2>
        <p className="text-slate-300 text-sm mb-6">Create your author account and submit your manuscript through our editorial management system.</p>
        <Link href="/dashboard/author" className="inline-flex items-center gap-2 bg-[#FEF54B] text-[#0F172A] font-bold px-6 py-3 rounded-xl text-sm hover:bg-[#e6dc00] transition-colors">
          <Icon name="upload_file" size={18} />
          Submit Manuscript
        </Link>
      </div>
    </div>
  )
}
