import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendReviewInvitation } from '@/lib/email/resend'

export async function POST(req: NextRequest) {
  const { manuscriptId, reviewerId, dueDate } = await req.json()
  const supabase = await createServiceClient()

  const { data: manuscript } = await supabase
    .from('manuscripts')
    .select('title, abstract')
    .eq('id', manuscriptId)
    .single()

  const { data: reviewer } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', reviewerId)
    .single()

  if (!manuscript || !reviewer?.email) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  await sendReviewInvitation({
    to: reviewer.email,
    reviewerName: reviewer.full_name,
    manuscriptId: manuscriptId.slice(0, 8).toUpperCase(),
    abstract: manuscript.abstract,
    dueDate: new Date(dueDate).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    reviewUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/reviewer`,
  })

  return NextResponse.json({ sent: true })
}
