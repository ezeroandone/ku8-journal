'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import StatusBadge from '@/components/ui/StatusBadge'
import Icon from '@/components/ui/Icon'
import { Manuscript, ManuscriptStatus } from '@/types'

const VALID_TRANSITIONS: Record<ManuscriptStatus, ManuscriptStatus[]> = {
  SUBMITTED: ['UNDER_INITIAL_REVIEW', 'REJECTED'],
  UNDER_INITIAL_REVIEW: ['UNDER_PEER_REVIEW', 'REJECTED_PLAGIARISM', 'REJECTED'],
  UNDER_PEER_REVIEW: ['REVISION_REQUIRED', 'ACCEPTED_PENDING_PAYMENT', 'REJECTED'],
  REVISION_REQUIRED: ['UNDER_PEER_REVIEW', 'ACCEPTED_PENDING_PAYMENT', 'REJECTED'],
  ACCEPTED_PENDING_PAYMENT: ['PAYMENT_VERIFIED'],
  PAYMENT_VERIFIED: ['FIRST_ONLINE'],
  FIRST_ONLINE: [],
  REJECTED: [],
  REJECTED_PLAGIARISM: [],
  WITHDRAWN: [],
}

export default function ManuscriptManagePage({ params }: { params: { id: string } }) {
  const [manuscript, setManuscript] = useState<Manuscript | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [similarity, setSimilarity] = useState('')
  const [reviewers, setReviewers] = useState<Profile[]>([])
  const [selectedReviewer, setSelectedReviewer] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [reassigning, setReassigning] = useState<string | null>(null)
  const [reassignTargetId, setReassignTargetId] = useState<Record<string, string>>({})
  const [reassignReason, setReassignReason] = useState<Record<string, string>>({})
  const router = useRouter()

  type Review = {
    id: string
    reviewer_id: string
    status: string
    recommendation: string | null
    due_date: string | null
    completed_at: string | null
    reassigned_at: string | null
    reassignment_reason: string | null
    profiles: { full_name: string; email: string } | null
  }

  type Profile = {
    id: string
    full_name: string
    email: string
    institution: string | null
    h_index_scopus: number
  }

  useEffect(() => {
    async function load() {
      const supabase = createClient()

      const { data: m } = await supabase
        .from('manuscripts')
        .select('*, profiles(full_name, email, institution)')
        .eq('id', params.id)
        .single()

      const { data: r } = await supabase
        .from('reviews')
        .select('id, reviewer_id, status, recommendation, due_date, completed_at, reassigned_at, reassignment_reason, profiles:reviewer_id(full_name, email)')
        .eq('manuscript_id', params.id)
        .order('created_at', { ascending: false })

      const { data: revs } = await supabase
        .from('profiles')
        .select('id, full_name, email, institution, h_index_scopus')
        .eq('role', 'reviewer')
        .order('full_name')

      setManuscript(m)
      setReviews((r ?? []) as unknown as Review[])
      setReviewers(revs ?? [])
      if (m?.similarity_index) setSimilarity(String(m.similarity_index))
      setLoading(false)
    }
    load()
  }, [params.id])

  async function updateStatus(newStatus: ManuscriptStatus) {
    setUpdating(true)
    const res = await fetch('/api/manuscripts/update-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ manuscriptId: params.id, status: newStatus }),
    })
    const data = await res.json()
    if (res.ok) {
      setManuscript((m) => m ? { ...m, status: newStatus } : m)
    } else {
      alert(data.error ?? 'Status update failed.')
    }
    setUpdating(false)
  }

  async function saveSimilarity() {
    const supabase = createClient()
    const val = parseFloat(similarity)
    await supabase
      .from('manuscripts')
      .update({ similarity_index: val })
      .eq('id', params.id)

    if (val > 18) {
      await updateStatus('REJECTED_PLAGIARISM')
    } else {
      setManuscript((m) => m ? { ...m, similarity_index: val } : m)
    }
  }

  async function assignReviewer() {
    if (!selectedReviewer || !dueDate) return
    const supabase = createClient()
    const { error } = await supabase.from('reviews').insert({
      manuscript_id: params.id,
      reviewer_id: selectedReviewer,
      status: 'pending',
      due_date: new Date(dueDate).toISOString(),
    })
    if (!error) {
      const reviewer = reviewers.find((r) => r.id === selectedReviewer)
      if (reviewer) {
        await fetch('/api/notifications/review-invitation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            manuscriptId: params.id,
            reviewerId: selectedReviewer,
            dueDate,
          }),
        })
      }
      router.refresh()
    }
  }

  async function handleReassign(reviewId: string) {
    const newReviewerId = reassignTargetId[reviewId]
    if (!newReviewerId) return
    setReassigning(reviewId)
    const res = await fetch('/api/reviews/reassign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewId,
        manuscriptId: params.id,
        newReviewerId,
        reason: reassignReason[reviewId] ?? '',
      }),
    })
    if (res.ok) {
      router.refresh()
    } else {
      const d = await res.json()
      alert(d.error ?? 'Reassignment failed.')
    }
    setReassigning(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Icon name="progress_activity" size={28} className="text-[#0F5257] animate-spin" />
      </div>
    )
  }

  if (!manuscript) return <p className="text-sm text-slate-500">Manuscript not found.</p>

  const author = Array.isArray(manuscript.profiles)
    ? manuscript.profiles[0]
    : manuscript.profiles
  const currentStatus = manuscript.status as ManuscriptStatus
  const nextStatuses = VALID_TRANSITIONS[currentStatus] ?? []

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 leading-snug mb-1">{manuscript.title}</h1>
            <p className="text-xs text-slate-500 font-mono">ID: {manuscript.id.slice(0, 8).toUpperCase()}</p>
          </div>
          <StatusBadge status={currentStatus} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          {[
            { label: 'Author', value: author?.full_name ?? '—' },
            { label: 'Institution', value: author?.institution ?? '—' },
            { label: 'Discipline', value: manuscript.discipline_section },
            { label: 'Submitted', value: new Date(manuscript.created_at).toLocaleDateString('en-GB') },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">{label}</p>
              <p className="text-slate-800 font-medium">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Abstract */}
      <div className="card">
        <h2 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
          <Icon name="subject" size={16} className="text-slate-400" />
          Abstract
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">{manuscript.abstract}</p>
      </div>

      {/* Status transitions */}
      {nextStatuses.length > 0 && (
        <div className="card">
          <h2 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
            <Icon name="swap_horiz" size={16} className="text-[#0F5257]" />
            Update Status
          </h2>
          <div className="flex flex-wrap gap-2">
            {nextStatuses.map((s) => (
              <button
                key={s}
                onClick={() => updateStatus(s)}
                disabled={updating}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                {updating ? 'Updating…' : `→ ${s.replace(/_/g, ' ')}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Plagiarism checker */}
      <div className="card">
        <h2 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
          <Icon name="plagiarism" size={16} className="text-[#0F5257]" />
          Similarity / Plagiarism Check
        </h2>
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label className="label">Similarity Index (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              step={0.01}
              value={similarity}
              onChange={(e) => setSimilarity(e.target.value)}
              className="input"
              placeholder="e.g. 14.5"
            />
          </div>
          <button onClick={saveSimilarity} className="btn-primary shrink-0">
            Save
          </button>
        </div>
        {manuscript.similarity_index !== null && (
          <div className={`mt-3 flex items-center gap-2 text-sm font-semibold ${manuscript.similarity_index > 18 ? 'text-red-600' : 'text-green-600'}`}>
            <Icon name={manuscript.similarity_index > 18 ? 'dangerous' : 'check_circle'} size={16} />
            {manuscript.similarity_index}% — {manuscript.similarity_index > 18 ? 'Exceeds 18% threshold' : 'Within acceptable limit'}
          </div>
        )}
      </div>

      {/* Reviewer assignment */}
      <div className="card">
        <h2 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
          <Icon name="group_add" size={16} className="text-[#0F5257]" />
          Assign Reviewer
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="label">Select Reviewer</label>
            <select
              value={selectedReviewer}
              onChange={(e) => setSelectedReviewer(e.target.value)}
              className="input"
            >
              <option value="">Choose reviewer…</option>
              {reviewers.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.full_name} ({r.institution ?? 'No institution'}) — Scopus h: {r.h_index_scopus}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Review Deadline</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="input"
            />
          </div>
        </div>
        <button
          onClick={assignReviewer}
          disabled={!selectedReviewer || !dueDate}
          className="btn-primary mt-3 text-xs"
        >
          <Icon name="person_add" size={15} />
          Assign & Send Invitation
        </button>

        {/* Current reviews */}
        {reviews.length > 0 && (
          <div className="mt-5 space-y-3">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">Assigned Reviewers</p>
            {reviews.map((review) => {
              const revProfile = Array.isArray(review.profiles) ? review.profiles[0] : review.profiles
              const isActive = review.status === 'pending' || review.status === 'accepted'
              const isOverdue = review.due_date && new Date(review.due_date) < new Date() && isActive
              return (
                <div key={review.id} className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-800">{revProfile?.full_name}</p>
                      <p className="text-[11px] text-slate-500">{revProfile?.email}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className={`badge text-[9px] ${
                          review.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' :
                          review.status === 'accepted'  ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          review.status === 'declined'  ? 'bg-red-50 text-red-700 border-red-200' :
                          'bg-yellow-50 text-yellow-700 border-yellow-200'
                        }`}>
                          {review.status}
                        </span>
                        {review.recommendation && (
                          <span className="badge bg-purple-50 text-purple-700 border-purple-200 text-[9px] capitalize">
                            {review.recommendation.replace(/_/g, ' ')}
                          </span>
                        )}
                        {review.due_date && (
                          <span className={`text-[10px] font-semibold ${isOverdue ? 'text-red-600' : 'text-slate-400'}`}>
                            Due: {new Date(review.due_date).toLocaleDateString('en-GB')}
                            {isOverdue && ' ⚠ overdue'}
                          </span>
                        )}
                        {review.reassigned_at && (
                          <span className="text-[10px] text-orange-600 flex items-center gap-1">
                            <Icon name="swap_horiz" size={10} />
                            Reassigned {new Date(review.reassigned_at).toLocaleDateString('en-GB')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Inline reassign (only for active reviews) */}
                  {isActive && (
                    <details className="border-t border-slate-200">
                      <summary className="px-4 py-2 text-[10px] font-semibold text-orange-600 cursor-pointer list-none flex items-center gap-1 hover:bg-orange-50 transition-colors">
                        <Icon name="swap_horiz" size={12} />
                        Reassign this review
                      </summary>
                      <div className="px-4 py-3 bg-orange-50/50 space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="label text-[10px]">New Reviewer</label>
                            <select
                              className="input text-xs"
                              value={reassignTargetId[review.id] ?? ''}
                              onChange={(e) => setReassignTargetId((s) => ({ ...s, [review.id]: e.target.value }))}
                            >
                              <option value="">Select reviewer…</option>
                              {reviewers
                                .filter((r) => r.id !== review.reviewer_id)
                                .map((r) => (
                                  <option key={r.id} value={r.id}>{r.full_name}</option>
                                ))
                              }
                            </select>
                          </div>
                          <div>
                            <label className="label text-[10px]">Reason (optional)</label>
                            <input
                              type="text"
                              className="input text-xs"
                              placeholder="e.g. Not responding…"
                              value={reassignReason[review.id] ?? ''}
                              onChange={(e) => setReassignReason((s) => ({ ...s, [review.id]: e.target.value }))}
                            />
                          </div>
                        </div>
                        <button
                          onClick={() => handleReassign(review.id)}
                          disabled={!reassignTargetId[review.id] || reassigning === review.id}
                          className="btn-primary text-xs py-1.5"
                        >
                          {reassigning === review.id ? (
                            <><Icon name="progress_activity" size={13} className="animate-spin" /> Reassigning…</>
                          ) : (
                            <><Icon name="swap_horiz" size={13} /> Confirm Reassignment</>
                          )}
                        </button>
                      </div>
                    </details>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
