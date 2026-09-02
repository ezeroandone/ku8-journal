'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Icon from '@/components/ui/Icon'

interface Props {
  reviewId: string
  manuscriptId: string
  currentReviewerId: string
  currentReviewerName: string
  manuscriptTitle: string
  reviewerOptions: { id: string; full_name: string }[]
}

export default function ReassignReviewerButton({
  reviewId,
  manuscriptId,
  currentReviewerId,
  currentReviewerName,
  manuscriptTitle,
  reviewerOptions,
}: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [newReviewerId, setNewReviewerId] = useState('')
  const [reason, setReason] = useState('')
  const [newDueDate, setNewDueDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const otherReviewers = reviewerOptions.filter((r) => r.id !== currentReviewerId)

  async function handleReassign(e: React.FormEvent) {
    e.preventDefault()
    if (!newReviewerId) { setError('Please select a reviewer.'); return }
    setSubmitting(true)
    setError('')

    const res = await fetch('/api/reviews/reassign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewId,
        manuscriptId,
        newReviewerId,
        reason: reason.trim(),
        newDueDate: newDueDate || undefined,
      }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Reassignment failed.')
      setSubmitting(false)
      return
    }
    setOpen(false)
    setReason('')
    setNewReviewerId('')
    setNewDueDate('')
    router.refresh()
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 text-[10px] font-semibold bg-orange-50 text-orange-700 border border-orange-200 px-2 py-1 rounded-full hover:bg-orange-100 transition-colors"
      >
        <Icon name="swap_horiz" size={12} />
        Reassign
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Reassign Review</h3>
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Icon name="close" size={20} />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">Manuscript</p>
              <p className="text-xs font-semibold text-slate-800 line-clamp-2">{manuscriptTitle}</p>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Currently assigned to: <span className="font-semibold text-slate-700">{currentReviewerName}</span>.
              The current reviewer will be removed and a new invitation will be sent.
            </p>

            {error && (
              <div className="mb-3 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700 flex items-center gap-2">
                <Icon name="error" size={14} />
                {error}
              </div>
            )}

            <form onSubmit={handleReassign} className="space-y-3">
              <div>
                <label className="label">New Reviewer *</label>
                <select
                  value={newReviewerId}
                  onChange={(e) => setNewReviewerId(e.target.value)}
                  className="input"
                  required
                >
                  <option value="">Select reviewer…</option>
                  {otherReviewers.map((r) => (
                    <option key={r.id} value={r.id}>{r.full_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">New Review Deadline</label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="input"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="label">Reason for Reassignment</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="input resize-none text-xs"
                  rows={2}
                  placeholder="e.g. Reviewer not responding, conflict of interest…"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-secondary flex-1 justify-center text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex-1 justify-center text-xs"
                >
                  {submitting ? (
                    <><Icon name="progress_activity" size={14} className="animate-spin" /> Reassigning…</>
                  ) : (
                    <><Icon name="swap_horiz" size={14} /> Reassign</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
