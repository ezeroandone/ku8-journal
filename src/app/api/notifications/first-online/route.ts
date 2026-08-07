import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendFirstOnlineNotification } from '@/lib/email/resend'

export async function POST(req: NextRequest) {
  const { manuscriptId, doi } = await req.json()
  const supabase = await createServiceClient()

  const { data: manuscript } = await supabase
    .from('manuscripts')
    .select('title, profiles:author_id(full_name, email)')
    .eq('id', manuscriptId)
    .single()

  if (!manuscript) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const profile = Array.isArray(manuscript.profiles) ? manuscript.profiles[0] : manuscript.profiles
  if (!profile?.email) return NextResponse.json({ sent: false })

  await sendFirstOnlineNotification({
    to: profile.email,
    authorName: profile.full_name ?? 'Author',
    manuscriptTitle: manuscript.title,
    doi,
    articleUrl: `${process.env.NEXT_PUBLIC_APP_URL}/article/${encodeURIComponent(doi)}`,
  })

  return NextResponse.json({ sent: true })
}
