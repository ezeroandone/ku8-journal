'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'

type PaidManuscript = {
  id: string
  title: string
  profiles: { full_name: string } | null
  discipline_section: string
}

export default function PublicationsEditorPage() {
  const [manuscripts, setManuscripts] = useState<PaidManuscript[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    manuscriptId: '',
    doi: '',
    volume: '',
    issue: '',
    year: String(new Date().getFullYear()),
    isFirstOnline: true,
    pdfUrl: '',
  })
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('manuscripts')
        .select('id, title, discipline_section, profiles:author_id(full_name)')
        .eq('status', 'PAYMENT_VERIFIED')
        .order('updated_at', { ascending: false })
      setManuscripts(data?.map((m) => ({
        ...m,
        profiles: Array.isArray(m.profiles) ? m.profiles[0] : m.profiles,
      })) ?? [])
      setLoading(false)
    }
    load()
  }, [])

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const supabase = createClient()
    const { error: pubErr } = await supabase.from('publications').insert({
      manuscript_id: form.manuscriptId,
      doi: form.doi,
      volume: parseInt(form.volume),
      issue: parseInt(form.issue),
      year: parseInt(form.year),
      is_first_online: form.isFirstOnline,
      pdf_final_url: form.pdfUrl || null,
    })

    if (pubErr) { setError(pubErr.message); setSaving(false); return }

    // Update manuscript status
    await supabase
      .from('manuscripts')
      .update({ status: 'FIRST_ONLINE' })
      .eq('id', form.manuscriptId)

    // Send email notification
    await fetch('/api/notifications/first-online', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ manuscriptId: form.manuscriptId, doi: form.doi }),
    })

    setSuccess(true)
    setSaving(false)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Publish Article</h1>
        <p className="text-sm text-slate-500 mt-0.5">Assign DOI and publish to First Online</p>
      </div>

      {success ? (
        <div className="card text-center py-12">
          <Icon name="check_circle" size={40} className="text-green-500 mx-auto mb-3" filled />
          <p className="text-base font-bold text-slate-900">Article Published!</p>
          <p className="text-sm text-slate-500 mt-1">The author has been notified.</p>
        </div>
      ) : (
        <form onSubmit={handlePublish} className="card space-y-5">
          <div>
            <label className="label">Select Manuscript *</label>
            {loading ? (
              <p className="text-xs text-slate-400">Loading…</p>
            ) : (
              <select
                value={form.manuscriptId}
                onChange={(e) => setForm((f) => ({ ...f, manuscriptId: e.target.value }))}
                required
                className="input"
              >
                <option value="">Choose manuscript…</option>
                {manuscripts.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} — {m.profiles?.full_name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="label">DOI *</label>
            <input
              value={form.doi}
              onChange={(e) => setForm((f) => ({ ...f, doi: e.target.value }))}
              required
              className="input font-mono"
              placeholder="10.1000/ku8.2026.0001"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Volume', key: 'volume', placeholder: '1' },
              { label: 'Issue', key: 'issue', placeholder: '1' },
              { label: 'Year', key: 'year', placeholder: '2026' },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="label">{label} *</label>
                <input
                  type="number"
                  value={form[key as keyof typeof form] as string}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  required
                  className="input"
                  placeholder={placeholder}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="label">Final PDF URL</label>
            <input
              value={form.pdfUrl}
              onChange={(e) => setForm((f) => ({ ...f, pdfUrl: e.target.value }))}
              className="input"
              placeholder="https://…"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="firstOnline"
              checked={form.isFirstOnline}
              onChange={(e) => setForm((f) => ({ ...f, isFirstOnline: e.target.checked }))}
              className="w-4 h-4"
            />
            <label htmlFor="firstOnline" className="text-sm text-slate-700">
              Publish as First Online (ahead of issue)
            </label>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
              <Icon name="error" size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" disabled={saving} className="btn-primary w-full justify-center">
            {saving ? (
              <><Icon name="progress_activity" size={16} className="animate-spin" /> Publishing…</>
            ) : (
              <><Icon name="public" size={16} /> Publish Article</>
            )}
          </button>
        </form>
      )}
    </div>
  )
}
