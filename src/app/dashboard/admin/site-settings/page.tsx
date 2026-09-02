'use client'

import { useEffect, useState, useRef } from 'react'
import Image from 'next/image'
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
  const [savingPayment, setSavingPayment] = useState(false)
  const [savedPayment, setSavedPayment] = useState(false)
  const [error, setError] = useState('')
  const [uploadingKey, setUploadingKey] = useState<string | null>(null)

  // New discipline form
  const [newDiscipline, setNewDiscipline] = useState({
    name: '', icon: 'article', color_from: 'from-slate-50', color_to: 'to-gray-100', topics: ''
  })
  const [addingDisc, setAddingDisc] = useState(false)

  // File input refs per hero key
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({})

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

  async function uploadHeroImage(heroKey: string, file: File) {
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10 MB.')
      return
    }
    setUploadingKey(heroKey)
    setError('')
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `heroes/${heroKey}.${ext}`

    const { error: uploadErr } = await supabase.storage
      .from('site-assets')
      .upload(path, file, { upsert: true, contentType: file.type })

    if (uploadErr) {
      setError(`Upload failed: ${uploadErr.message}`)
      setUploadingKey(null)
      return
    }

    const { data: urlData } = supabase.storage.from('site-assets').getPublicUrl(path)
    const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`

    await supabase.from('site_config')
      .upsert({ key: heroKey, value: publicUrl })

    setConfigs((c) => ({ ...c, [heroKey]: publicUrl }))
    setUploadingKey(null)
  }

  async function saveHeroImages() {
    setSaving(true); setSaved(false); setError('')
    const supabase = createClient()
    for (const { key } of HERO_KEYS) {
      if (configs[key] !== undefined) {
        await supabase.from('site_config')
          .upsert({ key, value: configs[key] })
      }
    }
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  async function savePaymentSettings() {
    setSavingPayment(true); setSavedPayment(false); setError('')
    const supabase = createClient()
    const paymentKeys = ['payment_gateway_enabled', 'payment_manual_enabled', 'payment_ngn_amount', 'payment_usd_amount']
    for (const key of paymentKeys) {
      if (configs[key] !== undefined) {
        await supabase.from('site_config').upsert({ key, value: configs[key] })
      }
    }
    setSavingPayment(false); setSavedPayment(true)
    setTimeout(() => setSavedPayment(false), 3000)
  }

  function toggleFlag(key: string) {
    setConfigs((c) => ({ ...c, [key]: c[key] === 'true' ? 'false' : 'true' }))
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
          Upload an image or enter a URL. Recommended size: 1920×600px, JPG/WebP, under 10 MB.
        </p>
        <div className="space-y-6">
          {HERO_KEYS.map(({ key, label }) => (
            <div key={key} className="border border-slate-200 rounded-xl overflow-hidden">
              {/* Preview strip */}
              <div className="relative h-28 bg-slate-100">
                {configs[key] ? (
                  <Image
                    src={configs[key]}
                    alt={label}
                    fill
                    sizes="(max-width: 768px) 100vw, 700px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Icon name="image" size={28} className="text-slate-300" />
                  </div>
                )}
                {/* Upload overlay button */}
                <label
                  htmlFor={`upload-${key}`}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <span className="flex items-center gap-2 bg-white text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg shadow">
                    {uploadingKey === key ? (
                      <Icon name="progress_activity" size={14} className="animate-spin" />
                    ) : (
                      <Icon name="upload" size={14} />
                    )}
                    {uploadingKey === key ? 'Uploading…' : 'Click to upload'}
                  </span>
                </label>
                <input
                  id={`upload-${key}`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  ref={(el) => { fileInputRefs.current[key] = el }}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) uploadHeroImage(key, file)
                  }}
                />
              </div>
              {/* URL field */}
              <div className="px-4 py-3 bg-white">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                  {label}
                </label>
                <input
                  className="input font-mono text-xs"
                  value={configs[key] ?? ''}
                  onChange={(e) => setConfigs((c) => ({ ...c, [key]: e.target.value }))}
                  placeholder="/hero-bg.webp or https://…"
                />
              </div>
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

      {/* ── Disciplines ───────────────────────────── */}      <div className="card">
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

      {/* ── Payment Settings ──────────────────────── */}
      <div className="card">
        <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
          <Icon name="payments" size={18} className="text-[#196842]" />
          Payment Settings
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Control which payment methods are available to authors. Disable the online gateway while KYC is pending and use manual bank-transfer verification instead.
        </p>

        <div className="space-y-4">
          {/* Online gateway toggle */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Online Payment Gateway (SeerBit)</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Allow authors to pay by card / USSD via SeerBit. Disable until KYC is approved.
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleFlag('payment_gateway_enabled')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                configs['payment_gateway_enabled'] === 'true' ? 'bg-[#196842]' : 'bg-slate-300'
              }`}
              role="switch"
              aria-checked={configs['payment_gateway_enabled'] === 'true'}
            >
              <span className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform ${
                configs['payment_gateway_enabled'] === 'true' ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Manual bank transfer toggle */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Manual Bank Transfer Verification</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Allow authors to upload a bank transfer receipt for manual confirmation by editors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleFlag('payment_manual_enabled')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                configs['payment_manual_enabled'] === 'true' ? 'bg-[#196842]' : 'bg-slate-300'
              }`}
              role="switch"
              aria-checked={configs['payment_manual_enabled'] === 'true'}
            >
              <span className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform ${
                configs['payment_manual_enabled'] === 'true' ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* APC amounts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label">APC Amount (NGN ₦)</label>
              <input
                type="number"
                className="input"
                value={configs['payment_ngn_amount'] ?? '50000'}
                onChange={(e) => setConfigs((c) => ({ ...c, payment_ngn_amount: e.target.value }))}
                placeholder="50000"
              />
            </div>
            <div>
              <label className="label">APC Amount (USD $)</label>
              <input
                type="number"
                className="input"
                value={configs['payment_usd_amount'] ?? '50'}
                onChange={(e) => setConfigs((c) => ({ ...c, payment_usd_amount: e.target.value }))}
                placeholder="50"
              />
            </div>
          </div>

          {/* Bank account details (informational — shown to authors) */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <p className="text-xs font-semibold text-amber-800 mb-1 flex items-center gap-1.5">
              <Icon name="info" size={14} />
              Bank Transfer Details (displayed to authors when manual payment is enabled)
            </p>
            <p className="text-xs text-amber-700 leading-relaxed">
              Account Name: KU8+ Journal · Bank: TBD · Account No.: TBD<br />
              Update these details in your <code className="bg-amber-100 px-1 rounded">.env.local</code> as{' '}
              <code className="bg-amber-100 px-1 rounded">NEXT_PUBLIC_BANK_ACCOUNT_NAME</code>,{' '}
              <code className="bg-amber-100 px-1 rounded">NEXT_PUBLIC_BANK_NAME</code>, and{' '}
              <code className="bg-amber-100 px-1 rounded">NEXT_PUBLIC_BANK_ACCOUNT_NO</code>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-5">
          <button onClick={savePaymentSettings} disabled={savingPayment} className="btn-primary text-xs">
            {savingPayment
              ? <><Icon name="progress_activity" size={14} className="animate-spin" /> Saving…</>
              : <><Icon name="save" size={14} /> Save Payment Settings</>
            }
          </button>
          {savedPayment && (
            <span className="text-xs text-[#196842] flex items-center gap-1">
              <Icon name="check_circle" size={14} /> Saved!
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
