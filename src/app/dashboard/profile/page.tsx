'use client'

import { useState, useEffect, useRef, ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'

interface ProfileForm {
  full_name: string
  institution: string
  h_index_scopus: string
  h_index_google_scholar: string
}

export default function ProfilePage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [userId, setUserId] = useState<string | null>(null)
  const [form, setForm] = useState<ProfileForm>({
    full_name: '',
    institution: '',
    h_index_scopus: '',
    h_index_google_scholar: '',
  })
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()

    async function loadProfile() {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) {
        router.push('/auth/login')
        return
      }
      setUserId(user.id)

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, institution, h_index_scopus, h_index_google_scholar, avatar_url')
        .eq('id', user.id)
        .single()

      if (profile) {
        setForm({
          full_name: profile.full_name ?? '',
          institution: profile.institution ?? '',
          h_index_scopus: profile.h_index_scopus != null ? String(profile.h_index_scopus) : '',
          h_index_google_scholar: profile.h_index_google_scholar != null ? String(profile.h_index_google_scholar) : '',
        })
        setAvatarUrl(profile.avatar_url ?? null)
      }

      setLoading(false)
    }

    loadProfile()
  }, [router])

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setSuccess(false)
    setError(null)
  }

  function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5 MB.')
      return
    }

    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
    setError(null)
  }

  async function handleSave() {
    if (!userId) return
    setSaving(true)
    setSuccess(false)
    setError(null)

    try {
      const supabase = createClient()
      let newAvatarUrl = avatarUrl

      // Upload avatar if a new file was selected
      if (avatarFile) {
        setUploadingAvatar(true)
        const ext = avatarFile.name.split('.').pop()
        const path = `${userId}/avatar.${ext}`

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(path, avatarFile, { upsert: true, contentType: avatarFile.type })

        if (uploadError) {
          throw new Error(`Avatar upload failed: ${uploadError.message}`)
        }

        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path)
        // Bust cache with a timestamp
        newAvatarUrl = `${urlData.publicUrl}?t=${Date.now()}`
        setUploadingAvatar(false)
      }

      // Save profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          full_name: form.full_name || null,
          institution: form.institution || null,
          h_index_scopus: form.h_index_scopus !== '' ? Number(form.h_index_scopus) : null,
          h_index_google_scholar: form.h_index_google_scholar !== '' ? Number(form.h_index_google_scholar) : null,
          avatar_url: newAvatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      if (updateError) throw new Error(updateError.message)

      setAvatarUrl(newAvatarUrl)
      setAvatarFile(null)
      setAvatarPreview(null)
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.')
    } finally {
      setSaving(false)
      setUploadingAvatar(false)
    }
  }

  const displayAvatar = avatarPreview ?? avatarUrl
  const initials = form.full_name ? form.full_name.charAt(0).toUpperCase() : '?'

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <Icon name="progress_activity" size={20} className="animate-spin" />
          Loading profile…
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Page title */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Update your personal information and profile picture.
        </p>
      </div>

      {/* Avatar card */}
      <div className="card flex items-center gap-6">
        {/* Avatar preview */}
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-slate-200 flex items-center justify-center bg-[#e8f2ec]">
            {displayAvatar ? (
              <Image
                src={displayAvatar}
                alt="Profile picture"
                width={80}
                height={80}
                className="w-full h-full object-cover"
                unoptimized={!!avatarPreview}
              />
            ) : (
              <span className="text-2xl font-bold text-[#196842]">{initials}</span>
            )}
          </div>
          {uploadingAvatar && (
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center">
              <Icon name="progress_activity" size={20} className="text-white animate-spin" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-900 mb-1">Profile Picture</p>
          <p className="text-xs text-slate-500 mb-3">
            JPG, PNG or WebP · Max 5 MB
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleAvatarChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary text-xs px-3 py-1.5"
          >
            <Icon name="upload" size={15} />
            {avatarFile ? 'Change Image' : 'Upload Image'}
          </button>
          {avatarFile && (
            <p className="text-[11px] text-[#196842] mt-1.5 flex items-center gap-1">
              <Icon name="check_circle" size={13} />
              {avatarFile.name} — ready to save
            </p>
          )}
        </div>
      </div>

      {/* Profile form */}
      <div className="card space-y-5">
        <h2 className="text-sm font-bold text-slate-900">Personal Information</h2>

        <div>
          <label className="label" htmlFor="full_name">Full Name</label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            className="input"
            placeholder="Dr. Jane Smith"
            value={form.full_name}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="label" htmlFor="institution">Institution / Affiliation</label>
          <input
            id="institution"
            name="institution"
            type="text"
            className="input"
            placeholder="University of Example"
            value={form.institution}
            onChange={handleChange}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="label" htmlFor="h_index_scopus">
              H-Index (Scopus)
            </label>
            <input
              id="h_index_scopus"
              name="h_index_scopus"
              type="number"
              min="0"
              className="input"
              placeholder="0"
              value={form.h_index_scopus}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="label" htmlFor="h_index_google_scholar">
              H-Index (Google Scholar)
            </label>
            <input
              id="h_index_google_scholar"
              name="h_index_google_scholar"
              type="number"
              min="0"
              className="input"
              placeholder="0"
              value={form.h_index_google_scholar}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            <Icon name="error" size={15} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 p-3 bg-[#e8f2ec] border border-[#196842]/20 rounded-lg text-xs text-[#196842]">
            <Icon name="check_circle" size={15} className="shrink-0" />
            Profile saved successfully.
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary text-xs px-4 py-2"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-primary text-xs px-5 py-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <Icon name="progress_activity" size={15} className="animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Icon name="save" size={15} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
