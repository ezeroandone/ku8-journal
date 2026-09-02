'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'
import { ROLE_LABELS, UserRole } from '@/types'

interface InvitationData {
  id: string
  email: string
  role: UserRole
  expires_at: string
}

function AcceptInvitationForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token') ?? ''

  const [invitation, setInvitation] = useState<InvitationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [tokenInvalid, setTokenInvalid] = useState(false)

  const [form, setForm] = useState({
    fullName: '',
    password: '',
    confirmPassword: '',
    institution: '',
  })

  useEffect(() => {
    if (!token) { setTokenInvalid(true); setLoading(false); return }

    const supabase = createClient()
    supabase
      .from('user_invitations')
      .select('id, email, role, expires_at')
      .eq('token', token)
      .is('accepted_at', null)
      .single()
      .then(({ data, error: err }) => {
        if (err || !data) {
          setTokenInvalid(true)
        } else if (new Date(data.expires_at) < new Date()) {
          setError('This invitation has expired. Please ask the editorial team to resend it.')
          setTokenInvalid(true)
        } else {
          setInvitation(data as InvitationData)
        }
        setLoading(false)
      })
  }, [token])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (!form.fullName.trim()) {
      setError('Please enter your full name.')
      return
    }

    setSubmitting(true)
    const supabase = createClient()

    // Create auth account
    const { error: signUpErr } = await supabase.auth.signUp({
      email: invitation!.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName.trim(),
          institution: form.institution.trim(),
        },
      },
    })

    if (signUpErr) {
      // If email already exists, try signing in and updating the role instead
      if (signUpErr.message.includes('already registered')) {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: invitation!.email,
          password: form.password,
        })
        if (signInErr) {
          setError('An account with this email already exists. Please use your existing password to sign in, then contact the editorial team.')
          setSubmitting(false)
          return
        }
      } else {
        setError(signUpErr.message)
        setSubmitting(false)
        return
      }
    }

    // Mark invitation as accepted via API (server-side, uses service role)
    const res = await fetch('/api/invitations/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? 'Failed to activate invitation.')
      setSubmitting(false)
      return
    }

    router.push('/dashboard/author?invited=1')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F8FAFC]">
        <Icon name="progress_activity" size={28} className="text-[#196842] animate-spin" />
      </div>
    )
  }

  if (tokenInvalid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4">
        <div className="w-full max-w-md card text-center py-10">
          <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="link_off" size={28} className="text-red-500" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mb-2">Invalid or Expired Link</h1>
          <p className="text-sm text-slate-600 mb-6">
            {error || 'This invitation link is invalid or has already been used.'}
          </p>
          <Link href="/auth/login" className="btn-primary justify-center">
            Go to Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-3 justify-center mb-8">
          <Image src="/ku8-logo.webp" alt="KU8+ Logo" width={44} height={44} className="rounded-xl object-contain" />
          <div>
            <p className="text-sm font-bold text-[#196842] leading-tight">KU8+ Journal</p>
            <p className="text-[10px] text-slate-500 leading-tight">Editorial Invitation</p>
          </div>
        </Link>

        <div className="card">
          {/* Invitation banner */}
          <div className="bg-[#e8f2ec] border border-[#196842]/20 rounded-xl px-4 py-3 mb-6 flex items-start gap-3">
            <Icon name="mail" size={18} className="text-[#196842] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#196842]">You have been invited to join the editorial team</p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Role: <span className="font-semibold">{ROLE_LABELS[invitation!.role] ?? invitation!.role}</span>
                {' · '}Email: <span className="font-semibold">{invitation!.email}</span>
              </p>
            </div>
          </div>

          <h1 className="text-xl font-extrabold text-slate-900 mb-5">Complete Registration</h1>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
              <Icon name="error" size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name *</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                required
                className="input"
                placeholder="Prof. John Adeyemi"
              />
            </div>

            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                value={invitation!.email}
                disabled
                className="input bg-slate-50 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="label">Institution / Affiliation</label>
              <input
                type="text"
                value={form.institution}
                onChange={(e) => setForm((f) => ({ ...f, institution: e.target.value }))}
                className="input"
                placeholder="University of Nigeria"
              />
            </div>

            <div>
              <label className="label">Password *</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
                className="input"
                placeholder="Min. 8 characters"
              />
            </div>

            <div>
              <label className="label">Confirm Password *</label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                required
                className="input"
                placeholder="Repeat password"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
              {submitting ? (
                <><Icon name="progress_activity" size={16} className="animate-spin" /> Setting up account…</>
              ) : (
                <><Icon name="how_to_reg" size={16} /> Accept & Create Account</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <Icon name="progress_activity" size={28} className="text-[#196842] animate-spin" />
      </div>
    }>
      <AcceptInvitationForm />
    </Suspense>
  )
}
