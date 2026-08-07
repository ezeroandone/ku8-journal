'use client'

import { useState } from 'react'
import { notFound, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'
import { Manuscript } from '@/types'

export default function PayAPCPage({ params }: { params: { id: string } }) {
  const [manuscript, setManuscript] = useState<Manuscript | null>(null)
  const [currency, setCurrency] = useState<'NGN' | 'USD'>('NGN')
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('manuscripts')
        .select('*')
        .eq('id', params.id)
        .single()

      if (!data || data.status !== 'ACCEPTED_PENDING_PAYMENT') {
        router.push('/dashboard/author')
        return
      }
      setManuscript(data)
      setLoading(false)
    }
    load()
  }, [params.id, router])

  async function handlePay() {
    setPaying(true)
    setError('')

    const res = await fetch('/api/payments/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        manuscriptId: params.id,
        currency,
      }),
    })

    const data = await res.json()

    if (!res.ok || !data.redirectLink) {
      setError(data.error ?? 'Payment initiation failed.')
      setPaying(false)
      return
    }

    // Redirect to SeerBit payment page
    window.location.href = data.redirectLink
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Icon name="progress_activity" size={28} className="text-[#0F5257] animate-spin" />
      </div>
    )
  }

  if (!manuscript) return null

  const amount = currency === 'NGN' ? '₦50,000' : '$50'

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Article Processing Charge</h1>
        <p className="text-sm text-slate-500 mt-1">Complete your payment to proceed to publication.</p>
      </div>

      {/* Manuscript info */}
      <div className="card mb-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
            <Icon name="check_circle" size={22} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-green-600 uppercase tracking-wide">Accepted for Publication</p>
            <p className="text-sm font-bold text-slate-900 mt-1 leading-snug">{manuscript.title}</p>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Manuscript ID: <span className="font-mono font-semibold">{manuscript.id.slice(0, 8).toUpperCase()}</span>
        </p>
      </div>

      {/* Currency selector */}
      <div className="card mb-6">
        <label className="label mb-3">Select Payment Currency</label>
        <div className="grid grid-cols-2 gap-3">
          {(['NGN', 'USD'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCurrency(c)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                currency === c
                  ? 'border-[#0F5257] bg-[#e6f0f1]'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <Icon name="payments" size={24} className={currency === c ? 'text-[#0F5257]' : 'text-slate-400'} />
              <div>
                <p className={`text-lg font-extrabold ${currency === c ? 'text-[#0F5257]' : 'text-slate-700'}`}>
                  {c === 'NGN' ? '₦50,000' : '$50'}
                </p>
                <p className="text-[11px] text-slate-500">{c === 'NGN' ? 'Nigerian Naira' : 'US Dollar'}</p>
              </div>
              {currency === c && (
                <Icon name="check_circle" size={16} className="text-[#0F5257]" filled />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Payment summary */}
      <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 mb-6">
        <table className="w-full text-sm">
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="py-2.5 text-slate-500">Article Processing Charge</td>
              <td className="py-2.5 font-bold text-right text-slate-900">{amount}</td>
            </tr>
            <tr>
              <td className="py-2.5 text-slate-500">Processing Fee</td>
              <td className="py-2.5 text-right text-slate-500">₦0 / $0</td>
            </tr>
            <tr>
              <td className="py-2.5 font-bold text-slate-900">Total</td>
              <td className="py-2.5 font-extrabold text-right text-[#0F5257] text-base">{amount}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
          <Icon name="error" size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handlePay}
        disabled={paying}
        className="btn-primary w-full justify-center text-base py-3"
      >
        {paying ? (
          <>
            <Icon name="progress_activity" size={18} className="animate-spin" />
            Redirecting to Payment…
          </>
        ) : (
          <>
            <Icon name="lock" size={18} />
            Pay {amount} Securely
          </>
        )}
      </button>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
        <Icon name="shield" size={14} />
        Secured by SeerBit Payment Gateway
      </div>
    </div>
  )
}
