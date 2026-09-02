import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { sendReviewInvitation } from '@/lib/email/resend'

const CAN_REASSIGN = [
  'editor_in_chief',
  'deputy_editor_in_chief',
  'system_admin',
]

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('role, full_name')
      .eq('id', user.id)
      .single()

    if (!callerProfile || !CAN_REASSIGN.includes(callerProfile.role)) {
      return NextResponse.json({ error: 'Forbidden — only Editor-in-Chief or Deputy Editor-in-Chief can reassign reviews.' }, { status: 403 })
    }

    const body = await req.json()
    const { reviewId, manuscriptId, newReviewerId, reason, newDueDate } = body as {
      reviewId: string
      manuscriptId: string
      newReviewerId: string
      reason?: string
      newDueDate?: string
    }

    if (!reviewId || !manuscriptId || !newReviewerId) {
      return NextResponse.json({ error: 'reviewId, manuscriptId and newReviewerId are required.' }, { status: 400 })
    }

    const serviceSupabase = await createServiceClient()

    // Fetch the existing review to verify it exists and is still active
    const { data: existingReview, error: revErr } = await serviceSupabase
      .from('reviews')
      .select('id, reviewer_id, status, due_date, manuscript_id')
      .eq('id', reviewId)
      .single()

    if (revErr || !existingReview) {
      return NextResponse.json({ error: 'Review not found.' }, { status: 404 })
    }

    if (!['pending', 'accepted'].includes(existingReview.status)) {
      return NextResponse.json(
        { error: 'Only pending or accepted reviews can be reassigned.' },
        { status: 400 }
      )
    }

    if (existingReview.reviewer_id === newReviewerId) {
      return NextResponse.json({ error: 'New reviewer is the same as the current reviewer.' }, { status: 400 })
    }

    // Fetch new reviewer profile for the invitation email
    const { data: newReviewer } = await serviceSupabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('id', newReviewerId)
      .single()

    if (!newReviewer) {
      return NextResponse.json({ error: 'New reviewer profile not found.' }, { status: 404 })
    }

    // Fetch manuscript for the email
    const { data: manuscript } = await serviceSupabase
      .from('manuscripts')
      .select('id, title, abstract')
      .eq('id', manuscriptId)
      .single()

    if (!manuscript) {
      return NextResponse.json({ error: 'Manuscript not found.' }, { status: 404 })
    }

    const dueDateIso = newDueDate
      ? new Date(newDueDate).toISOString()
      : existingReview.due_date

    // Update the review row: change reviewer, reset status, record reassignment
    await serviceSupabase
      .from('reviews')
      .update({
        reviewer_id: newReviewerId,
        status: 'pending',
        assigned_by: user.id,
        reassigned_at: new Date().toISOString(),
        reassignment_reason: reason ?? null,
        due_date: dueDateIso,
        // Clear any previous response fields
        recommendation: null,
        comments_for_author: null,
        comments_for_editor: null,
        completed_at: null,
      })
      .eq('id', reviewId)

    // Send invitation email to new reviewer
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
    await sendReviewInvitation({
      to: newReviewer.email,
      reviewerName: newReviewer.full_name,
      manuscriptId: manuscriptId.slice(0, 8).toUpperCase(),
      abstract: manuscript.abstract,
      dueDate: dueDateIso
        ? new Date(dueDateIso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
        : 'TBD',
      reviewUrl: `${appUrl}/dashboard/reviewer`,
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[REVIEW REASSIGN]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
