import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { UserRole, ADMIN_ROLES } from '@/types'

export async function DELETE(req: NextRequest) {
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

    const { id } = await req.json() as { id: string }
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

    const serviceSupabase = await createServiceClient()
    await serviceSupabase.from('user_invitations').delete().eq('id', id)

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[INVITATION REVOKE]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
