'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'

const BOARD_ROLES = [
  'Editor-in-Chief',
  'Deputy Editor',
  'Section Editor',
  'Associate Editor',
  'Editorial Assistant',
  'Reviewer',
]

interface Discipline { id: string; name: string }
interface Profile { id: string; full_name: string; email: string; institution: string | null }
interface BoardMember {
  id: string
  profile_id: string
  board_role: string
  discipline_id: string | null
  bio: string | null
  sort_order: number
  is_active: boolean
  profiles: Profile
  disciplines: Discipline | null
}

export default function EditorialBoardAdminPage() {
  const [members, setMembers] = useState<BoardMember[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [disciplines, setDisciplines] = useState<Discipline[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    profile_id: '',
    board_role: 'Section Editor',
    discipline_id: '',
    bio: '',
    sort_order: '0',
  })
  const [addingMember, setAddingMember] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const [{ data: boardData }, { data: profileData }, { data: discData }] = await Promise.all([
        supabase.from('editorial_board').select(`
          id, profile_id, board_role, discipline_id, bio, sort_order, is_active,
          profiles (id, full_name, email, institution),
          disciplines (id, name)
        `).order('sort_order'),
        supabase.from('profiles').select('id, full_name, email, institution').order('full_name'),
        supabase.from('disciplines').select('id, name').eq('is_active', true).order('sort_order'),
      ])
      setMembers((boardData as unknown as BoardMember[]) ?? [])
      setProfiles(profileData ?? [])
      setDisciplines(discData ?? [])
      setLoading(false)
    }
    load()
  }, [])

  async function addMember() {
    if (!form.profile_id) { setError('Select a profile'); return }
    setAddingMember(true); setError('')
    const supabase = createClient()
    const { data, error: err } = await supabase.from('editorial_board').insert({
      profile_id: form.profile_id,
      board_role: form.board_role,
      discipline_id: form.discipline_id || null,
      bio: form.bio || null,
      sort_order: parseInt(form.sort_order) || 0,
      is_active: true,
    }).select(`
      id, profile_id, board_role, discipline_id, bio, sort_order, is_active,
      profiles (id, full_name, email, institution),
      disciplines (id, name)
    `).single()
    if (err) { setError(err.message); setAddingMember(false); return }
    setMembers((m) => [...m, data as unknown as BoardMember])
    setForm({ profile_id: '', board_role: 'Section Editor', discipline_id: '', bio: '', sort_order: '0' })
    setAddingMember(false)
  }

  async function updateMember(id: string, patch: Record<string, unknown>) {
    setSaving(id)
    const supabase = createClient()
    await supabase.from('editorial_board').update(patch).eq('id', id)
    setMembers((m) => m.map((x) => x.id === id ? { ...x, ...patch } : x))
    setSaving(null)
  }

  async function removeMember(id: string) {
    if (!confirm('Remove this board member?')) return
    const supabase = createClient()
    await supabase.from('editorial_board').delete().eq('id', id)
    setMembers((m) => m.filter((x) => x.id !== id))
  }

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <Icon name="progress_activity" size={24} className="text-[#196842] animate-spin" />
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Editorial Board Management</h1>
        <p className="text-sm text-slate-500 mt-1">Add, assign disciplines, and manage board members</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          <Icon name="error" size={16} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      {/* Add member */}
      <div className="card">
        <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Icon name="person_add" size={16} className="text-[#196842]" />
          Add Board Member
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Profile (User) *</label>
            <select className="input" value={form.profile_id}
              onChange={(e) => setForm((f) => ({ ...f, profile_id: e.target.value }))}>
              <option value="">Select user…</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>{p.full_name} — {p.email}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Board Role *</label>
            <select className="input" value={form.board_role}
              onChange={(e) => setForm((f) => ({ ...f, board_role: e.target.value }))}>
              {BOARD_ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Assigned Discipline</label>
            <select className="input" value={form.discipline_id}
              onChange={(e) => setForm((f) => ({ ...f, discipline_id: e.target.value }))}>
              <option value="">None / All disciplines</option>
              {disciplines.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Sort Order</label>
            <input type="number" className="input" value={form.sort_order}
              onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))}
              placeholder="0" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Short Bio</label>
            <textarea className="input resize-none text-xs" rows={2} value={form.bio}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              placeholder="Optional short biography…" />
          </div>
        </div>
        <button onClick={addMember} disabled={addingMember} className="btn-primary text-xs mt-4">
          {addingMember ? 'Adding…' : <><Icon name="add" size={14} /> Add to Board</>}
        </button>
      </div>

      {/* Board members table */}
      <div className="card overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">Current Board ({members.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#F8FAFC] border-b border-slate-200">
              <tr>
                {['Name', 'Role', 'Discipline', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{m.profiles?.full_name}</p>
                    <p className="text-slate-400 text-[11px]">{m.profiles?.institution}</p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className="text-[11px] border border-slate-200 rounded-lg px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#196842]"
                      value={m.board_role}
                      onChange={(e) => updateMember(m.id, { board_role: e.target.value })}
                    >
                      {BOARD_ROLES.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className="text-[11px] border border-slate-200 rounded-lg px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#196842] max-w-44"
                      value={m.discipline_id ?? ''}
                      onChange={(e) => updateMember(m.id, { discipline_id: e.target.value || null })}
                    >
                      <option value="">All Disciplines</option>
                      {disciplines.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => updateMember(m.id, { is_active: !m.is_active })}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors ${
                        m.is_active
                          ? 'bg-[#e8f2ec] text-[#196842] hover:bg-[#196842] hover:text-white'
                          : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                      }`}
                    >
                      {saving === m.id ? '…' : m.is_active ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => removeMember(m.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors">
                      <Icon name="delete" size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {members.length === 0 && (
                <tr><td colSpan={5} className="text-center py-10 text-slate-400">No board members yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
