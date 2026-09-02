import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { sendPaymentReceipt, sendEditorialPaymentAlert } from '@/lib/email/resend'
import { ADMIN_ROLES, UserRole } from '@/types'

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

    if (!callerProfile || !ADMIN_ROLES.includes(callerProfile.role as UserRole)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json() as { paymentId: string; action: 'confirm' | 'reject'; rejectionReason?: string }
    const { paymentId, action, rejectionReason } = body

    if (!paymentId || !action) {
      return NextResponse.json({ error: 'paymentId and action required.' }, { status: 400 })
    }

    const serviceSupabase = await createServiceClient()

    const { data: payment, error: pErr } = await serviceSupabase
      .from('payments')
      .select('*, manuscripts(id, title, author_id), profiles:author_id(full_name, email)')
      .eq('id', paymentId)
      .single()

    if (pErr || !payment) {
      return NextResponse.json({ error: 'Payment not found.' }, { status: 404 })
    }

    if (payment.status !== 'pending') {
      return NextResponse.json({ error: 'Payment is not in pending state.' }, { status: 409 })
    }

    const manuscript = Array.isArray(payment.manuscripts) ? payment.manuscripts[0] : payment.manuscripts
    const profile    = Array.isArray(payment.profiles)    ? payment.profiles[0]    : payment.profiles
    const appUrl     = process.env.NEXT_PUBLIC_APP_URL ?? ''

    if (action === 'confirm') {
      await serviceSupabase
        .from('payments')
        .update({
          status: 'successful',
          confirmed_by: user.id,
          confirmed_at: new Date().toISOString(),
          paid_at: new Date().toISOString(),
        })
        .eq('id', paymentId)

      await serviceSupabase
        .from('manuscripts')
        .update({ status: 'PAYMENT_VERIFIED' })
        .eq('id', payment.manuscript_id)

      const amountStr = `${payment.currency === 'NGN' ? '₦' : '$'}${Number(payment.amount).toLocaleString()} (Bank Transfer)`

      if (profile?.email) {
        await sendPaymentReceipt({
          to: profile.email,
          authorName: profile.full_name ?? 'Author',
          manuscriptTitle: manuscript?.title ?? 'Your Manuscript',
          amount: amountStr,
          reference: payment.payment_reference,
          transactionId: 'BANK-TRANSFER-CONFIRMED',
        })
      }

      const editorialEmails = [
        process.env.EDITORIAL_ASSISTANT_EMAIL,
        process.env.EDITOR_IN_CHIEF_EMAIL,
      ].filter(Boolean) as string[]

      if (editorialEmails.length > 0) {
        await sendEditorialPaymentAlert({
          to: editorialEmails,
          manuscriptTitle: manuscript?.title ?? '',
          manuscriptId: payment.manuscript_id.slice(0, 8).toUpperCase(),
          authorName: profile?.full_name ?? 'Author',
          dashboardUrl: `${appUrl}/dashboard/editor`,
        })
      }

      return NextResponse.json({ success: true, newStatus: 'PAYMENT_VERIFIED' })
    }

    // action === 'reject'
    await serviceSupabase
      .from('payments')
      .update({
        status: 'failed',
        confirmed_by: user.id,
        confirmed_at: new Date().toISOString(),
        rejection_reason: rejectionReason ?? 'Receipt could not be verified.',
      })
      .eq('id', paymentId)

    return NextResponse.json({ success: true, newStatus: 'rejected' })
  } catch (err) {
    console.error('[PAYMENT CONFIRM]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
