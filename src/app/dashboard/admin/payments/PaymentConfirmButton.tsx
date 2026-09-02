'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Icon from '@/components/ui/Icon'

interface Props {
  paymentId: string
  manuscriptId: string
}

export default function PaymentConfirmButton({ paymentId, manuscriptId }: Props) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [rejecting, setRejecting]   = useState(false)
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [doneMessage, setDoneMessage] = useState('')

  if (done) {
    return (
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Icon name="check_circle" size={14} className="text-green-500" />
        {doneMessage}
      </div>
    )
  }

  async function handleConfirm() {
    setConfirming(true); setError('')
    const res = await fetch('/api/payments/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId, action: 'confirm' }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Confirmation failed.')
      setConfirming(false)
      return
    }
    setDone(true)
    setDoneMessage('Payment confirmed — manuscript moved to Payment Verified')
    router.refresh()
  }

  async function handleReject(e: React.FormEvent) {
    e.preventDefault()
    setRejecting(true); setError('')
    const res = await fetch('/api/payments/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId, action: 'reject', rejectionReason }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Rejection failed.')
      setRejecting(false)
      return
    }
    setDone(true)
    setDoneMessage('Receipt rejected — author will be notified.')
    router.refresh()
  }

  return (
    <div className="space-y-2">
      {error && (
        <div className="text-xs text-red-600 flex items-center gap-1">
          <Icon name="error" size={13} /> {error}
        </div>
      )}

      {!showRejectForm ? (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleConfirm}
            disabled={confirming}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#196842] text-white px-4 py-2 rounded-lg hover:bg-[#145536] transition-colors disabled:opacity-60"
          >
            {confirming
              ? <><Icon name="progress_activity" size={13} className="animate-spin" /> Confirming…</>
              : <><Icon name="check_circle" size={13} /> Confirm Payment</>
            }
          </button>
          <button
            onClick={() => setShowRejectForm(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors"
          >
            <Icon name="cancel" size={13} />
            Reject Receipt
          </button>
        </div>
      ) : (
        <form onSubmit={handleReject} className="space-y-2 bg-red-50 border border-red-200 rounded-xl p-3">
          <label className="text-xs font-semibold text-red-700">Reason for rejection</label>
          <input
            type="text"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="input text-xs border-red-200 focus:ring-red-300"
            placeholder="e.g. Amount does not match, receipt is unclear…"
            required
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowRejectForm(false)}
              className="btn-secondary text-xs py-1.5 flex-1 justify-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={rejecting}
              className="inline-flex items-center justify-center gap-1.5 flex-1 text-xs font-semibold bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-60"
            >
              {rejecting
                ? <><Icon name="progress_activity" size={13} className="animate-spin" /> Rejecting…</>
                : <><Icon name="cancel" size={13} /> Confirm Rejection</>
              }
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
