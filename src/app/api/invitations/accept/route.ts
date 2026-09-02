import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const { token } = await req.json() as { token: string }
    if (!token) return NextResponse.json({ error: 'token required' }, { status: 400 })

    const serviceSupabase = await createServiceClient()

    // Fetch and validate the invitation
    const { data: invitation, error: fetchErr } = await serviceSupabase
      .from('user_invitations')
      .select('id, email, role, expires_at, accepted_at')
      .eq('token', token)
      .single()

    if (fetchErr || !invitation) {
      return NextResponse.json({ error: 'Invalid invitation token.' }, { status: 404 })
    }
    if (invitation.accepted_at) {
      return NextResponse.json({ error: 'Invitation already used.' }, { status: 409 })
    }
    if (new Date(invitation.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Invitation has expired.' }, { status: 410 })
    }

    // Get the current user (must have just signed up/in with the invited email)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || user.email?.toLowerCase() !== invitation.email.toLowerCase()) {
      return NextResponse.json(
        { error: 'Authenticated user email does not match invitation.' },
        { status: 403 }
      )
    }

    // Set the user's role in their profile
    await serviceSupabase
      .from('profiles')
      .update({
        role: invitation.role,
        email: invitation.email,
      })
      .eq('id', user.id)

    // Mark invitation as accepted
    await serviceSupabase
      .from('user_invitations')
      .update({ accepted_at: new Date().toISOString() })
      .eq('id', invitation.id)

    return NextResponse.json({ success: true, role: invitation.role })
  } catch (err) {
    console.error('[INVITATION ACCEPT]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
