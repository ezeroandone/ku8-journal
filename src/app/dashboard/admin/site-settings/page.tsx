'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'

const HERO_KEYS: { key: string; label: string }[] = [
  { key: 'hero_aims_scope',      label: 'Aims & Scope page' },
  { key: 'hero_editorial_board', label: 'Editorial Board page' },
  { key: 'hero_guidelines',      label: 'Author Guidelines page' },
  { key: 'hero_archive',         label: 'Article Archive page' },
  { key: 'hero_policy_default',  label: 'Policy pages (default)' },
]

interface SiteConfig { key: string; value: string }
interface Discipline {
  id: string; name: string; icon: string; color_from: string; color_to: string
  topics: string[]; sort_order: number; is_active: boolean
}

export default function SiteSettingsPage() {
  const [configs, setConfigs] = useState<Record<string, string>>({})
  const [disciplines, setDisciplines] = useState<Discipline[]>([])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  // New discipline form
  const [newDiscipline, setNewDiscipline] = useState({
    name: '', icon: 'article', color_from: 'from-slate-50', color_to: 'to-gray-100', topics: ''
  })
  const [addingDisc, setAddingDisc] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: cfgData } = await supabase.from('site_config').select('key,value')
      const cfgMap: Record<string, string> = {}
      for (const row of (cfgData as SiteConfig[] ?? [])) cfgMap[row.key] = row.value
      setConfigs(cfgMap)

      const { data: discData } = await supabase
        .from('disciplines').select('*').order('sort_order')
      setDisciplines(discData ?? [])
    }
    load()
  }, [])

  async function saveHeroImages() {
    setSaving(true); setSaved(false); setError('')
    const supabase = createClient()
    for (const { key } of HERO_KEYS) {
      if (configs[key] !== undefined) {
        await supabase.from('site_config')
          .upsert({ key, value: configs[key], updated_at: new Date().toISOString() })
      }
    }
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  async function toggleDiscipline(id: string, current: boolean) {
    const supabase = createClient()
    await supabase.from('disciplines').update({ is_active: !current }).eq('id', id)
    setDisciplines((d) => d.map((x) => x.id === id ? { ...x, is_active: !current } : x))
  }

  async function deleteDiscipline(id: string) {
    if (!confirm('Remove this discipline? This cannot be undone.')) return
    const supabase = createClient()
    await supabase.from('disciplines').delete().eq('id', id)
    setDisciplines((d) => d.filter((x) => x.id !== id))
  }

  async function addDiscipline() {
    if (!newDiscipline.name.trim()) { setError('Name is required'); return }
    setAddingDisc(true); setError('')
    const supabase = createClient()
    const maxOrder = Math.max(0, ...disciplines.map((d) => d.sort_order))
    const topics = newDiscipline.topics.split('\n').map((t) => t.trim()).filter(Boolean)
    const { data, error: err } = await supabase.from('disciplines').insert({
      name: newDiscipline.name.trim(),
      icon: newDiscipline.icon || 'article',
      color_from: newDiscipline.color_from,
      color_to: newDiscipline.color_to,
      topics,
      sort_order: maxOrder + 1,
      is_active: true,
    }).select().single()
    if (err) { setError(err.message); setAddingDisc(false); return }
    setDisciplines((d) => [...d, data])
    setNewDiscipline({ name: '', icon: 'article', color_from: 'from-slate-50', color_to: 'to-gray-100', topics: '' })
    setAddingDisc(false)
  }

  async function updateDisciplineName(id: string, name: string) {
    const supabase = createClient()
    await supabase.from('disciplines').update({ name }).eq('id', id)
    setDisciplines((d) => d.map((x) => x.id === id ? { ...x, name } : x))
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Site Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Manage hero images, disciplines, and editorial content</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          <Icon name="error" size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* ── Hero Images ───────────────────────────── */}
      <div className="card">
        <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
          <Icon name="image" size={18} className="text-[#196842]" />
          Hero Background Images
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Enter a path (e.g. <code className="bg-slate-100 px-1 rounded">/hero-bg.webp</code>) or a full URL. Images must be uploaded to <code className="bg-slate-100 px-1 rounded">/public/</code> or a CDN first.
        </p>
        <div className="space-y-4">
          {HERO_KEYS.map(({ key, label }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input
                className="input font-mono text-xs"
                value={configs[key] ?? ''}
                onChange={(e) => setConfigs((c) => ({ ...c, [key]: e.target.value }))}
                placeholder="/hero-bg.webp"
              />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 mt-5">
          <button onClick={saveHeroImages} disabled={saving} className="btn-primary text-xs">
            {saving ? <><Icon name="progress_activity" size={14} className="animate-spin" /> Saving…</> : <><Icon name="save" size={14} /> Save Images</>}
          </button>
          {saved && <span className="text-xs text-[#196842] flex items-center gap-1"><Icon name="check_circle" size={14} /> Saved!</span>}
        </div>
      </div>

      {/* ── Disciplines ───────────────────────────── */}
      <div className="card">
        <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
          <Icon name="category" size={18} className="text-[#196842]" />
          Disciplinary Tracks
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Toggle, rename, or remove disciplines. Changes appear immediately on the public site.
        </p>

        <div className="space-y-2 mb-6">
          {disciplines.map((d) => (
            <div key={d.id} className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
              <input
                className="flex-1 bg-transparent text-sm font-medium text-slate-900 focus:outline-none border-b border-transparent focus:border-slate-300"
                defaultValue={d.name}
                onBlur={(e) => { if (e.target.value !== d.name) updateDisciplineName(d.id, e.target.value) }}
              />
              <span className="text-[11px] font-mono text-slate-400 shrink-0">{d.icon}</span>
              <button
                onClick={() => toggleDiscipline(d.id, d.is_active)}
                className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors ${
                  d.is_active
                    ? 'bg-[#e8f2ec] text-[#196842] hover:bg-[#196842] hover:text-white'
                    : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                }`}
              >
                {d.is_active ? 'Active' : 'Hidden'}
              </button>
              <button
                onClick={() => deleteDiscipline(d.id)}
                className="shrink-0 text-slate-400 hover:text-red-500 transition-colors"
                aria-label="Delete discipline"
              >
                <Icon name="delete" size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Add new discipline */}
        <details className="group">
          <summary className="cursor-pointer text-sm font-semibold text-[#196842] flex items-center gap-2 list-none">
            <Icon name="add_circle" size={18} />
            Add New Discipline
          </summary>
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            <div>
              <label className="label">Name *</label>
              <input className="input" value={newDiscipline.name}
                onChange={(e) => setNewDiscipline((n) => ({ ...n, name: e.target.value }))}
                placeholder="e.g. Nursing Sciences" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Material Icon Name</label>
                <input className="input font-mono text-xs" value={newDiscipline.icon}
                  onChange={(e) => setNewDiscipline((n) => ({ ...n, icon: e.target.value }))}
                  placeholder="article" />
              </div>
              <div>
                <label className="label">Card Gradient (from)</label>
                <input className="input font-mono text-xs" value={newDiscipline.color_from}
                  onChange={(e) => setNewDiscipline((n) => ({ ...n, color_from: e.target.value }))}
                  placeholder="from-slate-50" />
              </div>
            </div>
            <div>
              <label className="label">Topics (one per line)</label>
              <textarea className="input resize-none text-xs" rows={4} value={newDiscipline.topics}
                onChange={(e) => setNewDiscipline((n) => ({ ...n, topics: e.target.value }))}
                placeholder="Topic one&#10;Topic two&#10;Topic three" />
            </div>
            <button onClick={addDiscipline} disabled={addingDisc} className="btn-primary text-xs">
              {addingDisc ? 'Adding…' : <><Icon name="add" size={14} /> Add Discipline</>}
            </button>
          </div>
        </details>
      </div>
    </div>
  )
}
