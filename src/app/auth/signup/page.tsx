'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'

export default function SignupPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    institution: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }))
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)
    const supabase = createClient()

    const { error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName,
          institution: formData.institution,
        },
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setSuccess(true)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4">
        <div className="w-full max-w-md card text-center py-10">
          <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="mark_email_unread" size={28} className="text-green-600" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 mb-2">Check Your Email</h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            A verification link has been sent to <strong>{formData.email}</strong>. Click the link to activate your account.
          </p>
          <Link href="/auth/login" className="btn-primary justify-center">
            Back to Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 justify-center mb-8">
          <Image
            src="/ku8-logo.webp"
            alt="KU8+ Journal Logo"
            width={44}
            height={44}
            className="rounded-xl object-contain"
          />
          <div>
            <p className="text-sm font-bold text-[#196842] leading-tight">KU8+ Journal</p>
            <p className="text-[10px] text-slate-500 leading-tight">Author Registration</p>
          </div>
        </Link>

        <div className="card">
          <h1 className="text-xl font-extrabold text-slate-900 mb-6">Create Account</h1>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
              <Icon name="error" size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label htmlFor="fullName" className="label">Full Name *</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                required
                className="input"
                placeholder="Dr. John Adeyemi"
              />
            </div>

            <div>
              <label htmlFor="email" className="label">Email Address *</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="input"
                placeholder="you@university.edu.ng"
              />
            </div>

            <div>
              <label htmlFor="institution" className="label">Institution / Affiliation</label>
              <input
                id="institution"
                name="institution"
                type="text"
                value={formData.institution}
                onChange={handleChange}
                className="input"
                placeholder="University of Nigeria"
              />
            </div>

            <div>
              <label htmlFor="password" className="label">Password *</label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="input"
                placeholder="Min. 8 characters"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">Confirm Password *</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className="input"
                placeholder="Repeat password"
              />
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              By registering, you agree to our policies and confirm that submitted works are original and not under consideration elsewhere.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center"
            >
              {loading ? 'Creating Account…' : 'Create Account'}
            </button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-xs text-slate-500">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-[#196842] font-semibold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
