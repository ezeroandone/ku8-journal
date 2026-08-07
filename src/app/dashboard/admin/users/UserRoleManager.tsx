'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { UserRole } from '@/types'

const PROMOTABLE_ROLES: { value: UserRole; label: string }[] = [
  { value: 'author', label: 'Author' },
  { value: 'reviewer', label: 'Reviewer' },
  { value: 'section_editor', label: 'Section Editor' },
  { value: 'associate_editor', label: 'Associate Editor' },
  { value: 'editorial_assistant', label: 'Editorial Assistant' },
  { value: 'editor_in_chief', label: 'Editor-in-Chief' },
  { value: 'system_admin', label: 'System Administrator' },
]

export default function UserRoleManager({
  userId,
  currentRole,
}: {
  userId: string
  currentRole: UserRole
}) {
  const [role, setRole] = useState<UserRole>(currentRole)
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
        <option key={r.value} value={r.value}>{r.label}</option>
      ))}
    </select>
  )
}
