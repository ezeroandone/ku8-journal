'use client'

import { useEffect, useState } from 'react'
import Icon from '@/components/ui/Icon'
import { UserRole, ROLE_LABELS, ADMIN_ROLES } from '@/types'

const INVITABLE_ROLES: UserRole[] = [
  'author',
  'reviewer',
  'section_editor',
  'associate_editor',
  'deputy_editor_in_chief',
  'editor_in_chief',
  'system_admin',
]

interface Invitation {
  id: string
  email: string
  role: UserRole
  accepted_at: string | null
  expires_at: string
  created_at: string
  profiles: { full_name: string } | null
}

export default function InvitationManager() {
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [sending, setSending] = useState(false)
  const [revoking, setRevoking] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({ email: '', role: 'reviewer' as UserRole })

  async function fetchInvitations() {
    const res = await fetch('/api/invitations/list')
    if (res.ok) {
      const data = await res.json()
      setInvitations(data.invitations ?? [])
    }
    setLoadingList(false)
  }

  useEffect(() => { fetchInvitations() }, [])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    setSending(true)
    setError('')
    setSuccess('')

    const res = await fetch('/api/invitations/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: form.email.trim(), role: form.role }),
    })
    const data = await res.json()

    if (!res.ok) {
      setError(data.error ?? 'Failed to send invitation.')
    } else {
      setSuccess(`Invitation sent to ${form.email}.`)
      setForm({ email: '', role: 'reviewer' })
      fetchInvitations()
    }
    setSending(false)
  }

  async function revokeInvitation(id: string, email: string) {
    if (!confirm(`Revoke invitation for ${email}?`)) return
    setRevoking(id)
    await fetch('/api/invitations/revoke', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setInvitations((inv) => inv.filter((i) => i.id !== id))
    setRevoking(null)
  }

  function invitationStatus(inv: Invitation) {
    if (inv.accepted_at) return { label: 'Accepted', className: 'bg-green-50 text-green-700 border-green-200' }
    if (new Date(inv.expires_at) < new Date()) return { label: 'Expired', className: 'bg-slate-100 text-slate-500 border-slate-200' }
    return { label: 'Pending', className: 'bg-yellow-50 text-yellow-700 border-yellow-200' }
  }

  return (
    <div className="space-y-6">
      {/* Send invitation form */}
      <div className="card">
        <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Icon name="send" size={16} className="text-[#196842]" />
          Send Invitation
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          The recipient will receive an email with a secure link to register and be automatically assigned the chosen role.
        </p>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
            <Icon name="error" size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700 flex items-start gap-2">
            <Icon name="check_circle" size={16} className="mt-0.5 shrink-0" />
            {success}
          </div>
        )}

        <form onSubmit={handleSend} className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-52">
            <label className="label">Email Address *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="input"
              placeholder="colleague@university.edu.ng"
            />
          </div>
          <div className="min-w-48">
            <label className="label">Role *</label>
            <select
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as UserRole }))}
              className="input"
            >
              {INVITABLE_ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={sending} className="btn-primary text-xs shrink-0">
            {sending ? (
              <><Icon name="progress_activity" size={14} className="animate-spin" /> Sending…</>
            ) : (
              <><Icon name="send" size={14} /> Send Invitation</>
            )}
          </button>
        </form>
      </div>

      {/* Invitations list */}
      <div className="card overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <Icon name="mail" size={18} className="text-[#196842]" />
          <h2 className="text-sm font-bold text-slate-900">Invitations ({invitations.length})</h2>
        </div>

        {loadingList ? (
          <div className="flex items-center justify-center py-12">
            <Icon name="progress_activity" size={24} className="text-[#196842] animate-spin" />
          </div>
        ) : invitations.length === 0 ? (
          <div className="py-10 text-center text-slate-400 text-sm">No invitations sent yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#F8FAFC] border-b border-slate-200">
                <tr>
                  {['Email', 'Role', 'Invited By', 'Sent', 'Expires', 'Status', ''].map((h) => (
                    <th key={h} className="text-left px-4 py-3 font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invitations.map((inv) => {
                  const status = invitationStatus(inv)
                  const invitedBy = Array.isArray(inv.profiles) ? inv.profiles[0] : inv.profiles
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{inv.email}</td>
                      <td className="px-4 py-3">
                        <span className="badge bg-slate-100 text-slate-700 border-slate-200">
                          {ROLE_LABELS[inv.role] ?? inv.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{invitedBy?.full_name ?? '—'}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(inv.created_at).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(inv.expires_at).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${status.className}`}>{status.label}</span>
                      </td>
                      <td className="px-4 py-3">
                        {!inv.accepted_at && (
                          <button
                            onClick={() => revokeInvitation(inv.id, inv.email)}
                            disabled={revoking === inv.id}
                            className="text-slate-400 hover:text-red-500 transition-colors p-1"
                            title="Revoke invitation"
                          >
                            {revoking === inv.id
                              ? <Icon name="progress_activity" size={14} className="animate-spin" />
                              : <Icon name="delete" size={14} />
                            }
                          </button>
                        )}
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
