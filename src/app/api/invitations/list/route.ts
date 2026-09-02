import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { UserRole, ADMIN_ROLES } from '@/types'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || !ADMIN_ROLES.includes(profile.role as UserRole)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data: invitations } = await supabase
      .from('user_invitations')
      .select('id, email, role, accepted_at, expires_at, created_at, profiles:invited_by(full_name)')
      .order('created_at', { ascending: false })

    return NextResponse.json({ invitations: invitations ?? [] })
  } catch (err) {
    console.error('[INVITATION LIST]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
