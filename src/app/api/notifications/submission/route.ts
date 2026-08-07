import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import {
  sendSubmissionConfirmation,
  sendNewSubmissionAlert,
} from '@/lib/email/resend'

export async function POST(req: NextRequest) {
  const { manuscriptId } = await req.json()

  const supabase = await createServiceClient()

  const { data: manuscript } = await supabase
    .from('manuscripts')
    .select('*, profiles(full_name, email)')
    .eq('id', manuscriptId)
    .single()

  if (!manuscript) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const profile = Array.isArray(manuscript.profiles)
    ? manuscript.profiles[0]
    : manuscript.profiles

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''

  // Email to author
  if (profile?.email) {
    await sendSubmissionConfirmation({
      to: profile.email,
      authorName: profile.full_name ?? 'Author',
      manuscriptTitle: manuscript.title,
      manuscriptId: manuscript.id.slice(0, 8).toUpperCase(),
    })
  }

  // Email to editorial team
  const editorialEmails = [
    process.env.EDITORIAL_ASSISTANT_EMAIL,
    process.env.EDITOR_IN_CHIEF_EMAIL,
  ].filter(Boolean) as string[]

  if (editorialEmails.length > 0) {
    await sendNewSubmissionAlert({
      to: editorialEmails,
      manuscriptTitle: manuscript.title,
      manuscriptId: manuscript.id.slice(0, 8).toUpperCase(),
      authorName: profile?.full_name ?? 'Unknown',
      discipline: manuscript.discipline_section,
      dashboardUrl: `${appUrl}/dashboard/editor`,
    })
  }

  return NextResponse.json({ sent: true })
}
