import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Icon from '@/components/ui/Icon'
import UserRoleManager from './UserRoleManager'
import InvitationManager from './InvitationManager'
import { ROLE_LABELS } from '@/types'

export default async function UserManagementPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (
    profile?.role !== 'editor_in_chief' &&
    profile?.role !== 'deputy_editor_in_chief' &&
    profile?.role !== 'system_admin'
  ) {
    redirect('/dashboard/author')
  }

  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">User Management</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage existing users, promote roles, or invite new members directly by email
        </p>
      </div>

      {/* ── Invite Section ── */}
      <InvitationManager />

      {/* ── All Users ── */}
      <div className="card overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <Icon name="manage_accounts" size={18} className="text-[#196842]" />
          <h2 className="text-sm font-bold text-slate-900">All Users ({users?.length ?? 0})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#F8FAFC] border-b border-slate-200">
              <tr>
                {['Name', 'Email', 'Institution', 'Scopus h', 'Scholar h', 'Current Role', 'Change Role'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(users ?? []).map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{u.full_name || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-35 truncate">{u.institution ?? '—'}</td>
                  <td className="px-4 py-3 text-center font-bold text-[#196842]">{u.h_index_scopus ?? 0}</td>
                  <td className="px-4 py-3 text-center font-bold text-[#196842]">{u.h_index_google_scholar ?? 0}</td>
                  <td className="px-4 py-3">
                    <span className="badge bg-slate-100 text-slate-600 border-slate-200 text-[10px]">
                      {ROLE_LABELS[u.role as keyof typeof ROLE_LABELS] ?? u.role.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <UserRoleManager userId={u.id} currentRole={u.role} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
