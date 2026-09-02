import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import {
  sendPeerReviewStarted,
  sendRevisionRequired,
  sendAcceptancePendingPayment,
  sendPlagiarismRejection,
} from '@/lib/email/resend'
import { ManuscriptStatus } from '@/types'

const EDITOR_ROLES = ['editor_in_chief', 'deputy_editor_in_chief', 'associate_editor', 'section_editor', 'editorial_assistant', 'system_admin']

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || !EDITOR_ROLES.includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { manuscriptId, status, comments, deadline } = body as {
      manuscriptId: string
      status: ManuscriptStatus
      comments?: string
      deadline?: string
    }

    const serviceSupabase = await createServiceClient()

    // Fetch manuscript with author info
    const { data: manuscript } = await serviceSupabase
      .from('manuscripts')
      .select('*, profiles:author_id(full_name, email)')
      .eq('id', manuscriptId)
      .single()

    if (!manuscript) {
      return NextResponse.json({ error: 'Manuscript not found' }, { status: 404 })
    }

    // Update status
    await serviceSupabase
      .from('manuscripts')
      .update({ status })
      .eq('id', manuscriptId)

    const authorProfile = Array.isArray(manuscript.profiles)
      ? manuscript.profiles[0]
      : manuscript.profiles
    const authorEmail = authorProfile?.email
    const authorName = authorProfile?.full_name ?? 'Author'
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''

    // Send corresponding emails
    if (authorEmail) {
      switch (status) {
        case 'UNDER_PEER_REVIEW':
          await sendPeerReviewStarted({
            to: authorEmail,
            authorName,
            manuscriptTitle: manuscript.title,
          })
          break

        case 'REVISION_REQUIRED':
          await sendRevisionRequired({
            to: authorEmail,
            authorName,
            manuscriptTitle: manuscript.title,
            revisionType: 'Major',
            comments: comments ?? 'Please refer to the attached reviewer comments.',
            deadline: deadline ?? '21 days from today',
            submissionUrl: `${appUrl}/dashboard/author`,
          })
          break

        case 'ACCEPTED_PENDING_PAYMENT':
          await sendAcceptancePendingPayment({
            to: authorEmail,
            authorName,
            manuscriptTitle: manuscript.title,
            manuscriptId: manuscriptId.slice(0, 8).toUpperCase(),
            currency: 'NGN',
            paymentUrl: `${appUrl}/dashboard/author/manuscripts/${manuscriptId}/pay`,
          })
          break

        case 'REJECTED_PLAGIARISM':
          await sendPlagiarismRejection({
            to: authorEmail,
            authorName,
            manuscriptTitle: manuscript.title,
            similarityIndex: manuscript.similarity_index ?? 0,
            reportUrl: manuscript.similarity_report_url ?? undefined,
          })
          break
      }
    }

    return NextResponse.json({ success: true, status })
  } catch (err) {
    console.error('[UPDATE STATUS]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
