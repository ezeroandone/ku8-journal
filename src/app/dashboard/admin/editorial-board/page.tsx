'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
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
  photo_url: string | null
  profiles: Profile
  disciplines: Discipline | null
}

export default function EditorialBoardAdminPage() {
  const [members, setMembers] = useState<BoardMember[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [disciplines, setDisciplines] = useState<Discipline[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    profile_id: '',
    board_role: 'Section Editor',
    discipline_id: '',
    bio: '',
    sort_order: '0',
  })
  const [addingMember, setAddingMember] = useState(false)

  // File input refs for per-member photo uploads
  const photoRefs = useRef<Record<string, HTMLInputElement | null>>({})

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const [{ data: boardData }, { data: profileData }, { data: discData }] = await Promise.all([
        supabase.from('editorial_board').select(`
          id, profile_id, board_role, discipline_id, bio, sort_order, is_active, photo_url,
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
      photo_url: null,
    }).select(`
      id, profile_id, board_role, discipline_id, bio, sort_order, is_active, photo_url,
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

  async function uploadMemberPhoto(memberId: string, profileId: string, file: File) {
    if (file.size > 5 * 1024 * 1024) { setError('Photo must be under 5 MB.'); return }
    setUploadingId(memberId)
    setError('')
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `board/${profileId}.${ext}`

    const { error: uploadErr } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type })

    if (uploadErr) {
      setError(`Upload failed: ${uploadErr.message}`)
      setUploadingId(null)
      return
    }

    const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path)
    const photoUrl = `${urlData.publicUrl}?t=${Date.now()}`

    await supabase.from('editorial_board').update({ photo_url: photoUrl }).eq('id', memberId)
    // Also update the profile avatar_url so it shows everywhere
    await supabase.from('profiles').update({ avatar_url: photoUrl }).eq('id', profileId)

    setMembers((m) => m.map((x) => x.id === memberId ? { ...x, photo_url: photoUrl } : x))
    setUploadingId(null)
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
        <p className="text-sm text-slate-500 mt-1">Add, assign disciplines, upload photos, and manage board members</p>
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

      {/* Board members */}
      <div className="card overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">Current Board ({members.length})</h2>
        </div>

        {members.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">No board members yet</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {members.map((m) => {
              const photoSrc = m.photo_url ?? null
              const initials = m.profiles?.full_name?.charAt(0) ?? '?'

              return (
                <div key={m.id} className="px-6 py-4 flex flex-wrap gap-5 items-start hover:bg-slate-50 transition-colors">
                  {/* Photo upload */}
                  <div className="shrink-0">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-slate-200 bg-[#e8f2ec] flex items-center justify-center group">
                      {photoSrc ? (
                        <Image
                          src={photoSrc}
                          alt={m.profiles?.full_name ?? 'Member'}
                          fill
                          sizes="64px"
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <span className="text-xl font-black text-[#196842]">{initials}</span>
                      )}
                      {/* Hover upload overlay */}
                      <label
                        htmlFor={`photo-${m.id}`}
                        className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-xl"
                      >
                        {uploadingId === m.id ? (
                          <Icon name="progress_activity" size={18} className="text-white animate-spin" />
                        ) : (
                          <Icon name="photo_camera" size={18} className="text-white" />
                        )}
                      </label>
                      <input
                        id={`photo-${m.id}`}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        ref={(el) => { photoRefs.current[m.id] = el }}
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) uploadMemberPhoto(m.id, m.profile_id, file)
                        }}
                      />
                    </div>
                    <p className="text-[9px] text-slate-400 text-center mt-1">Hover to upload</p>
                  </div>

                  {/* Member info + controls */}
                  <div className="flex-1 min-w-0 space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{m.profiles?.full_name}</p>
                      <p className="text-[11px] text-slate-400">{m.profiles?.institution}</p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <div>
                        <label className="label text-[10px]">Role</label>
                        <select
                          className="text-[11px] border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#196842]"
                          value={m.board_role}
                          onChange={(e) => updateMember(m.id, { board_role: e.target.value })}
                        >
                          {BOARD_ROLES.map((r) => <option key={r}>{r}</option>)}
                        </select>
                      </div>

                      <div>
                        <label className="label text-[10px]">Discipline</label>
                        <select
                          className="text-[11px] border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#196842] max-w-44"
                          value={m.discipline_id ?? ''}
                          onChange={(e) => updateMember(m.id, { discipline_id: e.target.value || null })}
                        >
                          <option value="">All Disciplines</option>
                          {disciplines.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                      </div>

                      <div className="flex items-end">
                        <button
                          onClick={() => updateMember(m.id, { is_active: !m.is_active })}
                          className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-full transition-colors ${
                            m.is_active
                              ? 'bg-[#e8f2ec] text-[#196842] hover:bg-[#196842] hover:text-white'
                              : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                          }`}
                        >
                          {saving === m.id ? '…' : m.is_active ? 'Active' : 'Hidden'}
                        </button>
                      </div>

                      <div className="flex items-end">
                        <button onClick={() => removeMember(m.id)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-1"
                          title="Remove member"
                        >
                          <Icon name="delete" size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
