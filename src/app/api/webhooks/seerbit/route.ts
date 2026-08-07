import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import {
  sendPaymentReceipt,
  sendEditorialPaymentAlert,
} from '@/lib/email/resend'

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json()

    // SeerBit sends paymentStatus "00" for success
    const paymentStatus = payload.paymentStatus ?? payload.data?.paymentStatus
    const reference =
      payload.paymentReference ??
      payload.data?.paymentReference ??
      payload.payments?.paymentReference

    if (!reference) {
      return NextResponse.json({ received: true }, { status: 200 })
    }

    const supabase = await createServiceClient()

    if (paymentStatus === '00') {
      // Fetch the payment record
      const { data: payment, error: pErr } = await supabase
        .from('payments')
        .select('*, manuscripts(title, author_id), profiles:author_id(full_name, email)')
        .eq('payment_reference', reference)
        .single()

      if (pErr || !payment) {
        console.error('[WEBHOOK] Payment not found for reference:', reference)
        return NextResponse.json({ received: true }, { status: 200 })
      }

      const transactionId =
        payload.transactionId ??
        payload.data?.transactionId ??
        payload.payments?.transactionId ??
        'N/A'

      // Update payment record
      await supabase
        .from('payments')
        .update({
          status: 'successful',
          seerbit_transaction_id: transactionId,
          paid_at: new Date().toISOString(),
        })
        .eq('payment_reference', reference)

      // Update manuscript status
      await supabase
        .from('manuscripts')
        .update({ status: 'PAYMENT_VERIFIED' })
        .eq('id', payment.manuscript_id)

      // Get author info
      const manuscript = Array.isArray(payment.manuscripts)
        ? payment.manuscripts[0]
        : payment.manuscripts
      const profile = Array.isArray(payment.profiles)
        ? payment.profiles[0]
        : payment.profiles

      const authorEmail = profile?.email
      const authorName = profile?.full_name ?? 'Author'
      const manuscriptTitle = manuscript?.title ?? 'Your Manuscript'
      const amountStr = `${payment.currency === 'NGN' ? '₦' : '$'}${payment.amount.toLocaleString()}`

      // Email author receipt
      if (authorEmail) {
        await sendPaymentReceipt({
          to: authorEmail,
          authorName,
          manuscriptTitle,
          amount: amountStr,
          reference,
          transactionId,
        })
      }

      // Email editorial team
      const editorialEmails = [
        process.env.EDITORIAL_ASSISTANT_EMAIL,
        process.env.EDITOR_IN_CHIEF_EMAIL,
      ].filter(Boolean) as string[]

      if (editorialEmails.length > 0) {
        await sendEditorialPaymentAlert({
          to: editorialEmails,
          manuscriptTitle,
          manuscriptId: payment.manuscript_id.slice(0, 8).toUpperCase(),
          authorName,
          dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/editor`,
        })
      }
    } else {
      // Mark as failed
      await supabase
        .from('payments')
        .update({ status: 'failed' })
        .eq('payment_reference', reference)
    }

    return NextResponse.json({ received: true }, { status: 200 })
  } catch (err) {
    console.error('[SEERBIT WEBHOOK]', err)
    return NextResponse.json({ received: true }, { status: 200 })
  }
}
