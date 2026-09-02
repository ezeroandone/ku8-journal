'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'
import { Manuscript } from '@/types'

export default function PayAPCPage({ params }: { params: { id: string } }) {
  const [manuscript, setManuscript]         = useState<Manuscript | null>(null)
  const [currency, setCurrency]             = useState<'NGN' | 'USD'>('NGN')
  const [loading, setLoading]               = useState(true)
  const [paying, setPaying]                 = useState(false)
  const [uploading, setUploading]           = useState(false)
  const [error, setError]                   = useState('')
  const [receiptUploaded, setReceiptUploaded] = useState(false)
  const [receiptUrl, setReceiptUrl]         = useState<string | null>(null)
  const [activeTab, setActiveTab]           = useState<'online' | 'manual'>('manual')

  // Payment feature flags
  const [gatewayEnabled, setGatewayEnabled] = useState(false)
  const [manualEnabled, setManualEnabled]   = useState(true)
  const [ngnAmount, setNgnAmount]           = useState(50000)
  const [usdAmount, setUsdAmount]           = useState(50)

  const fileRef = useRef<HTMLInputElement | null>(null)
  const router  = useRouter()

  useEffect(() => {
    async function load() {
      const supabase = createClient()

      // Load manuscript
      const { data: m } = await supabase
        .from('manuscripts')
        .select('*')
        .eq('id', params.id)
        .single()

      if (!m || m.status !== 'ACCEPTED_PENDING_PAYMENT') {
        router.push('/dashboard/author')
        return
      }
      setManuscript(m)

      // Load payment flags from site_config
      const { data: cfg } = await supabase
        .from('site_config')
        .select('key, value')
        .in('key', ['payment_gateway_enabled', 'payment_manual_enabled', 'payment_ngn_amount', 'payment_usd_amount'])

      const cfgMap: Record<string, string> = {}
      for (const row of cfg ?? []) cfgMap[row.key] = row.value

      const gwEnabled = cfgMap['payment_gateway_enabled'] === 'true'
      const mnEnabled = cfgMap['payment_manual_enabled'] !== 'false' // default true
      setGatewayEnabled(gwEnabled)
      setManualEnabled(mnEnabled)
      if (cfgMap['payment_ngn_amount']) setNgnAmount(Number(cfgMap['payment_ngn_amount']))
      if (cfgMap['payment_usd_amount']) setUsdAmount(Number(cfgMap['payment_usd_amount']))

      // Default tab: if gateway disabled, show manual
      setActiveTab(gwEnabled ? 'online' : 'manual')

      // Check if a receipt was already uploaded
      const { data: existingPay } = await supabase
        .from('payments')
        .select('receipt_url, status')
        .eq('manuscript_id', params.id)
        .eq('payment_method', 'bank_transfer')
        .single()

      if (existingPay?.receipt_url) {
        setReceiptUrl(existingPay.receipt_url)
        setReceiptUploaded(true)
      }

      setLoading(false)
    }
    load()
  }, [params.id, router])

  async function handleOnlinePay() {
    setPaying(true); setError('')
    const res = await fetch('/api/payments/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ manuscriptId: params.id, currency }),
    })
    const data = await res.json()
    if (!res.ok || !data.redirectLink) {
      setError(data.error ?? 'Payment initiation failed.')
      setPaying(false)
      return
    }
    window.location.href = data.redirectLink
  }

  async function handleReceiptUpload(file: File) {
    setUploading(true); setError('')
    const form = new FormData()
    form.append('manuscriptId', params.id)
    form.append('currency', currency)
    form.append('receipt', file)

    const res = await fetch('/api/payments/upload-receipt', { method: 'POST', body: form })
    const data = await res.json()

    if (!res.ok) {
      setError(data.error ?? 'Upload failed.')
    } else {
      setReceiptUrl(data.receiptUrl)
      setReceiptUploaded(true)
    }
    setUploading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Icon name="progress_activity" size={28} className="text-[#196842] animate-spin" />
      </div>
    )
  }
  if (!manuscript) return null

  const amount     = currency === 'NGN' ? `₦${ngnAmount.toLocaleString()}` : `$${usdAmount}`
  const bankName   = process.env.NEXT_PUBLIC_BANK_NAME ?? '[Bank Name TBD]'
  const bankAccNo  = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NO ?? '[Account Number TBD]'
  const bankAccNm  = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME ?? 'KU8+ Journal'

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Article Processing Charge</h1>
        <p className="text-sm text-slate-500 mt-1">Complete your payment to proceed to publication.</p>
      </div>

      {/* Manuscript info */}
      <div className="card">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
            <Icon name="check_circle" size={22} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-green-600 uppercase tracking-wide">Accepted for Publication</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5 leading-snug">{manuscript.title}</p>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          ID: <span className="font-mono font-semibold">{manuscript.id.slice(0, 8).toUpperCase()}</span>
        </p>
      </div>

      {/* Currency selector */}
      <div className="card">
        <label className="label mb-3">Payment Currency</label>
        <div className="grid grid-cols-2 gap-3">
          {(['NGN', 'USD'] as const).map((c) => (
            <button key={c} type="button" onClick={() => setCurrency(c)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                currency === c ? 'border-[#196842] bg-[#e8f2ec]' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <Icon name="payments" size={24} className={currency === c ? 'text-[#196842]' : 'text-slate-400'} />
              <div className="text-center">
                <p className={`text-lg font-extrabold ${currency === c ? 'text-[#196842]' : 'text-slate-700'}`}>
                  {c === 'NGN' ? `₦${ngnAmount.toLocaleString()}` : `$${usdAmount}`}
                </p>
                <p className="text-[11px] text-slate-500">{c === 'NGN' ? 'Nigerian Naira' : 'US Dollar'}</p>
              </div>
              {currency === c && <Icon name="check_circle" size={16} className="text-[#196842]" />}
            </button>
          ))}
        </div>
      </div>

      {/* Payment method tabs */}
      {(gatewayEnabled || manualEnabled) ? (
        <div className="card space-y-4">
          {/* Tab strip — only show if both methods are enabled */}
          {gatewayEnabled && manualEnabled && (
            <div className="flex rounded-xl border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setActiveTab('online')}
                className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${
                  activeTab === 'online'
                    ? 'bg-[#196842] text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon name="credit_card" size={14} className="inline mr-1.5" />
                Online Payment
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('manual')}
                className={`flex-1 py-2.5 text-xs font-semibold transition-colors border-l border-slate-200 ${
                  activeTab === 'manual'
                    ? 'bg-[#196842] text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon name="account_balance" size={14} className="inline mr-1.5" />
                Bank Transfer
              </button>
            </div>
          )}

          {/* Online payment panel */}
          {activeTab === 'online' && gatewayEnabled && (
            <div className="space-y-4">
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2 text-slate-500">APC</td>
                      <td className="py-2 font-bold text-right text-slate-900">{amount}</td>
                    </tr>
                    <tr>
                      <td className="py-2 font-bold text-slate-900">Total</td>
                      <td className="py-2 font-extrabold text-right text-[#196842] text-base">{amount}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
                  <Icon name="error" size={16} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <button onClick={handleOnlinePay} disabled={paying} className="btn-primary w-full justify-center text-sm py-3">
                {paying
                  ? <><Icon name="progress_activity" size={17} className="animate-spin" /> Redirecting to Payment…</>
                  : <><Icon name="lock" size={17} /> Pay {amount} Securely</>
                }
              </button>
              <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
                <Icon name="shield" size={13} /> Secured by SeerBit Payment Gateway
              </p>
            </div>
          )}

          {/* Manual bank transfer panel */}
          {activeTab === 'manual' && manualEnabled && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
                <p className="text-xs font-bold text-blue-800 flex items-center gap-1.5">
                  <Icon name="account_balance" size={14} />
                  Bank Transfer Details
                </p>
                <div className="grid grid-cols-1 gap-1.5 text-xs">
                  {[
                    { label: 'Account Name', value: bankAccNm },
                    { label: 'Bank', value: bankName },
                    { label: 'Account Number', value: bankAccNo },
                    { label: 'Amount', value: amount },
                    { label: 'Narration / Reference', value: `APC-${manuscript.id.slice(0, 8).toUpperCase()}` },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between py-1 border-b border-blue-100 last:border-0">
                      <span className="text-blue-600 font-semibold">{label}</span>
                      <span className="font-mono font-bold text-blue-900 text-right ml-2">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                <p className="font-semibold mb-1 flex items-center gap-1"><Icon name="info" size={13} /> How it works</p>
                <ol className="list-decimal ml-4 space-y-0.5 leading-relaxed">
                  <li>Transfer the exact amount to the account above</li>
                  <li>Take a screenshot or download the receipt from your bank</li>
                  <li>Upload the receipt below</li>
                  <li>An editor will verify and confirm your payment within 1–2 business days</li>
                </ol>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
                  <Icon name="error" size={16} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              {receiptUploaded ? (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Icon name="check_circle" size={18} className="text-green-600" />
                    <p className="text-sm font-semibold text-green-700">Receipt uploaded — awaiting editor confirmation</p>
                  </div>
                  {receiptUrl && (
                    <a
                      href={receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-[#196842] font-semibold hover:underline"
                    >
                      <Icon name="open_in_new" size={13} />
                      View uploaded receipt
                    </a>
                  )}
                  <p className="text-xs text-slate-500">
                    Need to replace it? Upload a new file below.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="btn-secondary text-xs"
                  >
                    <Icon name="upload" size={14} />
                    Replace Receipt
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="btn-primary w-full justify-center text-sm py-3"
                >
                  {uploading
                    ? <><Icon name="progress_activity" size={17} className="animate-spin" /> Uploading…</>
                    : <><Icon name="upload_file" size={17} /> Upload Payment Receipt</>
                  }
                </button>
              )}

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleReceiptUpload(file)
                  e.target.value = ''
                }}
              />
              <p className="text-center text-[11px] text-slate-400">
                Accepted: JPG, PNG, WebP, PDF — max 10 MB
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="card text-center py-10">
          <Icon name="payments" size={36} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500">Payment system temporarily unavailable</p>
          <p className="text-xs text-slate-400 mt-1">
            Please contact the editorial team at{' '}
            <a href="mailto:journal@ku8.org.ng" className="text-[#196842] hover:underline">journal@ku8.org.ng</a>
          </p>
        </div>
      )}
    </div>
  )
}
