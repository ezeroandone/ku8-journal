'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'

type Recommendation = 'accept' | 'minor_revision' | 'major_revision' | 'reject'

export default function SubmitReviewPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const action = searchParams.get('action')

  const [review, setReview] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    commentsForAuthor: '',
    commentsForEditor: '',
    recommendation: '' as Recommendation | '',
  })

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('reviews')
        .select('*, manuscripts(title, abstract, article_type, discipline_section)')
        .eq('id', params.id)
        .single()
      setReview(data)
      setLoading(false)

      // Handle accept/decline via URL param
      if (action === 'accept') {
        await supabase.from('reviews').update({ status: 'accepted' }).eq('id', params.id)
        setReview((r) => r ? { ...r, status: 'accepted' } : r)
      } else if (action === 'decline') {
        await supabase.from('reviews').update({ status: 'declined' }).eq('id', params.id)
        router.push('/dashboard/reviewer')
      }
    }
    load()
  }, [params.id, action, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.recommendation) { setError('Please select a recommendation.'); return }
    setSubmitting(true)
    setError('')

    const supabase = createClient()
    const { error: err } = await supabase
      .from('reviews')
      .update({
        status: 'completed',
        comments_for_author: form.commentsForAuthor,
        comments_for_editor: form.commentsForEditor,
        recommendation: form.recommendation,
        completed_at: new Date().toISOString(),
      })
      .eq('id', params.id)

    if (err) {
      setError(err.message)
      setSubmitting(false)
    } else {
      router.push('/dashboard/reviewer?reviewed=1')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Icon name="progress_activity" size={28} className="text-[#0F5257] animate-spin" />
      </div>
    )
  }

  const manuscript = Array.isArray(review?.manuscripts) ? review!.manuscripts[0] : review?.manuscripts as Record<string, unknown> | null

  const RECOMMENDATIONS: { value: Recommendation; label: string; color: string }[] = [
    { value: 'accept', label: 'Accept', color: 'border-green-400 bg-green-50 text-green-700' },
    { value: 'minor_revision', label: 'Minor Revision', color: 'border-yellow-400 bg-yellow-50 text-yellow-700' },
    { value: 'major_revision', label: 'Major Revision', color: 'border-orange-400 bg-orange-50 text-orange-700' },
    { value: 'reject', label: 'Reject', color: 'border-red-400 bg-red-50 text-red-700' },
  ]

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Submit Review</h1>
        <p className="text-sm text-slate-500 mt-0.5">Double-blind review — author identity is not disclosed</p>
      </div>

      {/* Manuscript preview */}
      <div className="card mb-6">
        <div className="flex gap-2 mb-3">
          <span className="badge bg-slate-100 text-slate-600 border-slate-200 text-[10px]">{manuscript?.article_type as string}</span>
          <span className="badge bg-[#e6f0f1] text-[#0F5257] border-[#0F5257]/20 text-[10px]">{manuscript?.discipline_section as string}</span>
        </div>
        <h2 className="text-sm font-bold text-slate-900 mb-3">[Anonymous Manuscript]</h2>
        <p className="text-xs text-slate-700 leading-relaxed">{manuscript?.abstract as string}</p>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
          <Icon name="error" size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Recommendation */}
        <div className="card">
          <label className="label mb-4">Overall Recommendation *</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {RECOMMENDATIONS.map((rec) => (
              <button
                key={rec.value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, recommendation: rec.value }))}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-xs font-bold transition-all ${
                  form.recommendation === rec.value
                    ? rec.color + ' border-2'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {form.recommendation === rec.value && (
                  <Icon name="check_circle" size={16} filled />
                )}
                {rec.label}
              </button>
            ))}
          </div>
        </div>

        {/* Comments for author */}
        <div className="card">
          <label className="label">Comments for Author *</label>
          <p className="text-[11px] text-slate-500 mb-2">
            These comments will be shared with the author. Maintain anonymity — do not reveal your identity.
          </p>
          <textarea
            value={form.commentsForAuthor}
            onChange={(e) => setForm((f) => ({ ...f, commentsForAuthor: e.target.value }))}
            required
            rows={8}
            className="input resize-none"
            placeholder="Provide constructive, detailed feedback on the manuscript's strengths and areas for improvement…"
          />
        </div>

        {/* Comments for editor */}
        <div className="card">
          <label className="label">Confidential Comments for Editor</label>
          <p className="text-[11px] text-slate-500 mb-2">
            Optional. These comments are only visible to the editorial team, not the author.
          </p>
          <textarea
            value={form.commentsForEditor}
            onChange={(e) => setForm((f) => ({ ...f, commentsForEditor: e.target.value }))}
            rows={4}
            className="input resize-none"
            placeholder="Any confidential notes for the editor…"
          />
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
          {submitting ? (
            <>
              <Icon name="progress_activity" size={16} className="animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              <Icon name="send" size={16} />
              Submit Review
            </>
          )}
        </button>
      </form>
    </div>
  )
}
