import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Icon from '@/components/ui/Icon'
import PaymentConfirmButton from './PaymentConfirmButton'

const ALLOWED_ROLES = ['editor_in_chief', 'deputy_editor_in_chief', 'system_admin']

export default async function PaymentManagementPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || !ALLOWED_ROLES.includes(profile.role)) {
    redirect('/dashboard/author')
  }

  // Fetch all payments (all statuses) with manuscript + author info
  const { data: payments } = await supabase
    .from('payments')
    .select(`
      id,
      payment_reference,
      amount,
      currency,
      payment_method,
      status,
      receipt_url,
      rejection_reason,
      created_at,
      paid_at,
      confirmed_at,
      manuscripts (id, title),
      profiles:author_id (full_name, email)
    `)
    .order('created_at', { ascending: false })

  type PayRow = {
    id: string
    payment_reference: string
    amount: number
    currency: string
    payment_method: string
    status: string
    receipt_url: string | null
    rejection_reason: string | null
    created_at: string
    paid_at: string | null
    confirmed_at: string | null
    manuscripts: { id: string; title: string } | null
    profiles: { full_name: string; email: string } | null
  }

  const rows = (payments ?? []) as unknown as PayRow[]

  const pendingManual  = rows.filter((p) => p.payment_method === 'bank_transfer' && p.status === 'pending')
  const allPayments    = rows

  const totalPending    = pendingManual.length
  const totalConfirmed  = rows.filter((p) => p.status === 'successful').length
  const totalOnline     = rows.filter((p) => p.payment_method === 'online' && p.status === 'successful').length
  const totalManual     = rows.filter((p) => p.payment_method === 'bank_transfer' && p.status === 'successful').length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Payment Management</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Review and confirm manual bank-transfer receipts uploaded by authors
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Pending Confirmation', value: totalPending, icon: 'pending_actions', color: 'text-yellow-600' },
          { label: 'Confirmed', value: totalConfirmed, icon: 'task_alt', color: 'text-green-600' },
          { label: 'Online (SeerBit)', value: totalOnline, icon: 'credit_card', color: 'text-blue-600' },
          { label: 'Manual (Bank)', value: totalManual, icon: 'account_balance', color: 'text-purple-600' },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <Icon name={s.icon} size={20} className={`${s.color} mx-auto mb-2`} />
            <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Pending receipts — needs action */}
      {pendingManual.length > 0 && (
        <div className="card overflow-hidden p-0">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
            <h2 className="text-sm font-bold text-slate-900">
              Pending Bank Transfer Receipts ({pendingManual.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {pendingManual.map((pay) => {
              const manuscript = Array.isArray(pay.manuscripts) ? pay.manuscripts[0] : pay.manuscripts
              const author     = Array.isArray(pay.profiles)    ? pay.profiles[0]    : pay.profiles
              const amountStr  = `${pay.currency === 'NGN' ? '₦' : '$'}${Number(pay.amount).toLocaleString()}`

              return (
                <div key={pay.id} className="px-6 py-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                        {manuscript?.title ?? 'Untitled'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Author: <span className="font-semibold text-slate-700">{author?.full_name}</span>
                        {' · '}{author?.email}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Ref: <span className="font-mono">{pay.payment_reference}</span>
                        {' · '}Amount: <span className="font-semibold text-[#196842]">{amountStr}</span>
                        {' · '}Submitted: {new Date(pay.created_at).toLocaleDateString('en-GB')}
                      </p>
                    </div>
                    <span className="badge bg-yellow-50 text-yellow-700 border-yellow-200 shrink-0">
                      Awaiting Confirmation
                    </span>
                  </div>

                  {/* Receipt preview */}
                  {pay.receipt_url && (
                    <div className="flex items-center gap-3">
                      <a
                        href={pay.receipt_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#196842] font-semibold border border-[#196842]/30 bg-[#e8f2ec] px-3 py-1.5 rounded-lg hover:bg-[#196842] hover:text-white transition-colors"
                      >
                        <Icon name="receipt_long" size={14} />
                        View Receipt
                      </a>
                      {pay.receipt_url.endsWith('.pdf') ? (
                        <span className="text-[10px] text-slate-400">PDF document</span>
                      ) : (
                        <span className="text-[10px] text-slate-400">Image file</span>
                      )}
                    </div>
                  )}

                  {/* Confirm / Reject actions */}
                  <PaymentConfirmButton
                    paymentId={pay.id}
                    manuscriptId={manuscript?.id ?? ''}
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {pendingManual.length === 0 && (
        <div className="card flex flex-col items-center justify-center py-12 text-slate-400">
          <Icon name="task_alt" size={36} className="mb-3 text-green-300" />
          <p className="text-sm font-medium">No pending receipts to review</p>
          <p className="text-xs mt-1">All bank transfer payments have been processed</p>
        </div>
      )}

      {/* All payments table */}
      <div className="card overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <Icon name="payments" size={18} className="text-[#196842]" />
          <h2 className="text-sm font-bold text-slate-900">All Payments ({allPayments.length})</h2>
        </div>
        {allPayments.length === 0 ? (
          <div className="py-10 text-center text-slate-400 text-sm">No payments recorded yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#F8FAFC] border-b border-slate-200">
                <tr>
                  {['Reference', 'Author', 'Manuscript', 'Amount', 'Method', 'Status', 'Date'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allPayments.map((pay) => {
                  const manuscript = Array.isArray(pay.manuscripts) ? pay.manuscripts[0] : pay.manuscripts
                  const author     = Array.isArray(pay.profiles)    ? pay.profiles[0]    : pay.profiles
                  const amountStr  = `${pay.currency === 'NGN' ? '₦' : '$'}${Number(pay.amount).toLocaleString()}`
                  const statusCls  =
                    pay.status === 'successful' ? 'bg-green-50 text-green-700 border-green-200' :
                    pay.status === 'pending'    ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                    'bg-red-50 text-red-700 border-red-200'

                  return (
                    <tr key={pay.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">
                        {pay.payment_reference.slice(0, 20)}…
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{author?.full_name ?? '—'}</p>
                        <p className="text-slate-400">{author?.email}</p>
                      </td>
                      <td className="px-4 py-3 max-w-48 truncate text-slate-700">
                        {manuscript?.title ?? '—'}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#196842] whitespace-nowrap">{amountStr}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${pay.payment_method === 'bank_transfer' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                          {pay.payment_method === 'bank_transfer' ? 'Bank Transfer' : 'Online'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${statusCls} capitalize`}>{pay.status}</span>
                        {pay.rejection_reason && (
                          <p className="text-[10px] text-red-500 mt-0.5 max-w-32 truncate" title={pay.rejection_reason}>
                            {pay.rejection_reason}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {new Date(pay.created_at).toLocaleDateString('en-GB')}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
