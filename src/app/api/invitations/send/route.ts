import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { sendInvitation } from '@/lib/email/resend'
import { ROLE_LABELS, UserRole, ADMIN_ROLES } from '@/types'
import { randomBytes } from 'crypto'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, full_name')
      .eq('id', user.id)
      .single()

    if (!profile || !ADMIN_ROLES.includes(profile.role as UserRole)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { email, role } = body as { email: string; role: UserRole }

    if (!email || !role) {
      return NextResponse.json({ error: 'email and role are required' }, { status: 400 })
    }

    const token = randomBytes(32).toString('hex')
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
    const inviteUrl = `${appUrl}/auth/accept-invitation?token=${token}`

    const serviceSupabase = await createServiceClient()

    // Check if email already has an active invitation
    const { data: existing } = await serviceSupabase
      .from('user_invitations')
      .select('id')
      .eq('email', email.toLowerCase())
      .is('accepted_at', null)
      .gt('expires_at', new Date().toISOString())
      .single()

    if (existing) {
      return NextResponse.json(
        { error: 'An active invitation already exists for this email.' },
        { status: 409 }
      )
    }

    // Insert invitation
    const { error: insertErr } = await serviceSupabase
      .from('user_invitations')
      .insert({
        email: email.toLowerCase(),
        role,
        token,
        invited_by: user.id,
      })

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 })
    }

    // Send email
    await sendInvitation({
      to: email,
      roleName: ROLE_LABELS[role] ?? role,
      invitedBy: profile.full_name ?? 'The Editorial Team',
      inviteUrl,
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[INVITATION SEND]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
