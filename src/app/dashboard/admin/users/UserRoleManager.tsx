'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { UserRole, ROLE_LABELS } from '@/types'

const PROMOTABLE_ROLES: UserRole[] = [
  'author',
  'reviewer',
  'section_editor',
  'associate_editor',
  'deputy_editor_in_chief',
  'editor_in_chief',
  'system_admin',
]

export default function UserRoleManager({
  userId,
  currentRole,
}: {
  userId: string
  currentRole: UserRole
}) {
  // Normalise legacy value for display
  const normalised: UserRole =
    currentRole === 'editorial_assistant' ? 'deputy_editor_in_chief' : currentRole
  const [role, setRole] = useState<UserRole>(normalised)
  const [saving, setSaving] = useState(false)

  async function handleSave(newRole: UserRole) {
    setSaving(true)
    const supabase = createClient()
    await supabase.from('profiles').update({ role: newRole }).eq('id', userId)
    setRole(newRole)
    setSaving(false)
  }

  return (
    <select
      value={role}
      onChange={(e) => handleSave(e.target.value as UserRole)}
      disabled={saving}
      className="text-[11px] border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#196842]"
    >
      {PROMOTABLE_ROLES.map((r) => (
        <option key={r} value={r}>{ROLE_LABELS[r]}</option>
      ))}
    </select>
  )
}
