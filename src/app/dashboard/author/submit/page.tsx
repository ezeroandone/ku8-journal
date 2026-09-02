'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'
import { DISCIPLINE_SECTIONS, ARTICLE_TYPES } from '@/types'

export default function SubmitManuscriptPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [parentManuscripts, setParentManuscripts] = useState<{ id: string; title: string }[]>([])

  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    keywords: '',
    discipline_section: '',
    article_type: 'Original Research' as string,
    case_study_type: '' as '' | 'parent' | 'child',
    parent_manuscript_id: '',
  })

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target
    setFormData((p) => ({ ...p, [name]: value }))

    // When article type changes to Case Study, fetch published parent case studies
    if (name === 'article_type' && value === 'Case Study') {
      const supabase = createClient()
      supabase
        .from('manuscripts')
        .select('id, title')
        .eq('article_type', 'Case Study')
        .eq('case_study_type', 'parent')
        .order('title')
        .then(({ data }) => setParentManuscripts(data ?? []))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (step < 3) {
      setStep((s) => s + 1)
      return
    }

    setError('')
    setLoading(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }

    let fileUrl: string | null = null

    // Upload file to Supabase Storage
    if (file) {
      const ext = file.name.split('.').pop()
      const fileName = `${user.id}/${Date.now()}.${ext}`
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('manuscripts')
        .upload(fileName, file, { upsert: false })

      if (uploadError) {
        setError('File upload failed: ' + uploadError.message)
        setLoading(false)
        return
      }
      fileUrl = uploadData.path
    }

    const keywords = formData.keywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)

    const { data: manuscript, error: insertError } = await supabase
      .from('manuscripts')
      .insert({
        title: formData.title,
        abstract: formData.abstract,
        keywords,
        discipline_section: formData.discipline_section,
        article_type: formData.article_type,
        file_url: fileUrl,
        author_id: user.id,
        status: 'SUBMITTED',
        case_study_type: formData.article_type === 'Case Study' && formData.case_study_type
          ? formData.case_study_type
          : null,
        parent_manuscript_id: formData.article_type === 'Case Study' && formData.case_study_type === 'child' && formData.parent_manuscript_id
          ? formData.parent_manuscript_id
          : null,
      })
      .select()
      .single()

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    // Trigger submission emails via API
    await fetch('/api/notifications/submission', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ manuscriptId: manuscript.id }),
    })

    router.push('/dashboard/author?submitted=1')
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Submit Manuscript</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Please read the{' '}
          <a href="/submissions/guidelines" className="text-[#196842] hover:underline">
            Author Guidelines
          </a>{' '}
          before submitting.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-8">
        {['Manuscript Details', 'Abstract & Keywords', 'File Upload'].map((label, idx) => {
          const num = idx + 1
          const isDone = step > num
          const isCurrent = step === num
          return (
            <div key={label} className="flex items-center">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                    isDone
                      ? 'bg-[#196842] border-[#196842] text-white'
                      : isCurrent
                      ? 'bg-white border-[#196842] text-[#196842]'
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  {isDone ? <Icon name="check" size={14} /> : num}
                </div>
                <span className={`text-[10px] font-semibold whitespace-nowrap ${isCurrent ? 'text-slate-900' : 'text-slate-400'}`}>
                  {label}
                </span>
              </div>
              {idx < 2 && (
                <div className={`h-0.5 w-16 mx-1 mb-4 ${step > num ? 'bg-[#196842]' : 'bg-slate-200'}`} />
              )}
            </div>
          )
        })}
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
          <Icon name="error" size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Step 1: Manuscript Details */}
        {step === 1 && (
          <div className="card space-y-5">
            <div>
              <label className="label">Manuscript Title *</label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="input"
                placeholder="Full title as it will appear in the journal"
              />
            </div>
            <div>
              <label className="label">Article Type *</label>
              <select
                name="article_type"
                value={formData.article_type}
                onChange={handleChange}
                required
                className="input"
              >
                {ARTICLE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Disciplinary Section *</label>
              <select
                name="discipline_section"
                value={formData.discipline_section}
                onChange={handleChange}
                required
                className="input"
              >
                <option value="">Select a section…</option>
                {DISCIPLINE_SECTIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Case Study sub-type — only shown when Case Study is selected */}
            {formData.article_type === 'Case Study' && (
              <div className="space-y-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                  <span className="text-base">📂</span> Case Study Structure
                </p>
                <div>
                  <label className="label">Case Study Type *</label>
                  <select
                    name="case_study_type"
                    value={formData.case_study_type}
                    onChange={handleChange}
                    required
                    className="input"
                  >
                    <option value="">Select type…</option>
                    <option value="parent">Parent Case Study (standalone / main case)</option>
                    <option value="child">Child Case Study (follow-up / extension of an existing case)</option>
                  </select>
                </div>

                {formData.case_study_type === 'child' && (
                  <div>
                    <label className="label">Parent Case Study</label>
                    <p className="text-[11px] text-slate-500 mb-1.5">
                      Link this submission to its parent case study. If the parent is not yet published, leave blank and editors can link it later.
                    </p>
                    <select
                      name="parent_manuscript_id"
                      value={formData.parent_manuscript_id}
                      onChange={handleChange}
                      className="input"
                    >
                      <option value="">— Link to parent later —</option>
                      {parentManuscripts.map((m) => (
                        <option key={m.id} value={m.id}>{m.title}</option>
                      ))}
                    </select>
                  </div>
                )}

                <p className="text-[10px] text-amber-700 leading-relaxed">
                  {formData.case_study_type === 'parent'
                    ? '✓ This will be a standalone parent case study. Other authors may submit child case studies that reference it.'
                    : formData.case_study_type === 'child'
                    ? '✓ This is a follow-up or extension of an existing case study. It will be linked to the parent for readers to navigate between related cases.'
                    : 'Select a type to see more information.'
                  }
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Abstract & Keywords */}
        {step === 2 && (
          <div className="card space-y-5">
            <div>
              <label className="label">Abstract *</label>
              <p className="text-[11px] text-slate-500 mb-2">150–250 words. Structured: Background, Methods, Results, Conclusion.</p>
              <textarea
                name="abstract"
                value={formData.abstract}
                onChange={handleChange}
                required
                rows={8}
                className="input resize-none"
                placeholder="Enter your structured abstract here…"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                {formData.abstract.trim().split(/\s+/).filter(Boolean).length} words
              </p>
            </div>
            <div>
              <label className="label">Keywords *</label>
              <p className="text-[11px] text-slate-500 mb-2">5–8 keywords, comma-separated.</p>
              <input
                name="keywords"
                value={formData.keywords}
                onChange={handleChange}
                required
                className="input"
                placeholder="machine learning, neural networks, deep learning, NLP, AI"
              />
            </div>
          </div>
        )}

        {/* Step 3: File Upload */}
        {step === 3 && (
          <div className="card space-y-5">
            <div>
              <label className="label">Manuscript File *</label>
              <p className="text-[11px] text-slate-500 mb-3">
                Accepted formats: <strong>.docx</strong> (Microsoft Word) or <strong>.zip</strong> (LaTeX). Max size: 20 MB.
              </p>

              <label
                htmlFor="file"
                className={`flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                  file ? 'border-[#196842] bg-[#e8f2ec]' : 'border-slate-300 bg-slate-50 hover:border-[#196842] hover:bg-[#e8f2ec]/50'
                }`}
              >
                <Icon
                  name={file ? 'description' : 'upload_file'}
                  size={32}
                  className={file ? 'text-[#196842]' : 'text-slate-400'}
                />
                <p className={`mt-2 text-sm font-semibold ${file ? 'text-[#196842]' : 'text-slate-500'}`}>
                  {file ? file.name : 'Click to upload or drag & drop'}
                </p>
                {file && (
                  <p className="text-xs text-slate-400 mt-1">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                )}
              </label>
              <input
                id="file"
                type="file"
                accept=".docx,.zip"
                className="sr-only"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>

            {/* Summary */}
            <div className="bg-[#F8FAFC] rounded-lg p-4 border border-slate-200 text-xs space-y-1.5">
              <p className="font-bold text-slate-700 mb-2 text-sm">Submission Summary</p>
              <p><span className="text-slate-500">Title:</span> <span className="text-slate-900 font-medium">{formData.title}</span></p>
              <p><span className="text-slate-500">Type:</span> <span className="text-slate-900">{formData.article_type}{formData.case_study_type ? ` (${formData.case_study_type})` : ''}</span></p>
              <p><span className="text-slate-500">Section:</span> <span className="text-slate-900">{formData.discipline_section}</span></p>
            </div>

            <div className="flex items-start gap-2">
              <input type="checkbox" id="declaration" required className="mt-0.5" />
              <label htmlFor="declaration" className="text-xs text-slate-600 leading-relaxed">
                I confirm that this manuscript is original, has not been published elsewhere, and is not currently under review at another journal. I accept the journal's terms and open-access policy.
              </label>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="btn-secondary"
            >
              <Icon name="arrow_back" size={16} />
              Back
            </button>
          ) : (
            <div />
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
          >
            {loading ? (
              'Submitting…'
            ) : step < 3 ? (
              <>
                Next <Icon name="arrow_forward" size={16} />
              </>
            ) : (
              <>
                <Icon name="send" size={16} />
                Submit Manuscript
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
