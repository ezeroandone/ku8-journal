import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const formData = await req.formData()
    const manuscriptId = formData.get('manuscriptId') as string
    const currency     = (formData.get('currency') as 'NGN' | 'USD') ?? 'NGN'
    const file         = formData.get('receipt') as File | null

    if (!manuscriptId || !file) {
      return NextResponse.json({ error: 'manuscriptId and receipt file are required.' }, { status: 400 })
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'Receipt file must be under 10 MB.' }, { status: 400 })
    }

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowed.includes(file.type)) {
      return NextResponse.json({ error: 'Only JPG, PNG, WebP, or PDF receipts are accepted.' }, { status: 400 })
    }

    // Verify manuscript belongs to user and is in ACCEPTED_PENDING_PAYMENT
    const { data: manuscript, error: mErr } = await supabase
      .from('manuscripts')
      .select('id, title, status, author_id')
      .eq('id', manuscriptId)
      .eq('author_id', user.id)
      .eq('status', 'ACCEPTED_PENDING_PAYMENT')
      .single()

    if (mErr || !manuscript) {
      return NextResponse.json({ error: 'Manuscript not found or not eligible for payment.' }, { status: 400 })
    }

    const serviceSupabase = await createServiceClient()
    const ext  = file.name.split('.').pop() ?? 'pdf'
    const path = `receipts/${manuscriptId}/${Date.now()}.${ext}`

    const arrayBuf = await file.arrayBuffer()
    const { error: uploadErr } = await serviceSupabase.storage
      .from('manuscripts')
      .upload(path, Buffer.from(arrayBuf), { upsert: true, contentType: file.type })

    if (uploadErr) {
      return NextResponse.json({ error: `Upload failed: ${uploadErr.message}` }, { status: 500 })
    }

    const { data: urlData } = serviceSupabase.storage.from('manuscripts').getPublicUrl(path)
    const receiptUrl = urlData.publicUrl

    const paymentRef = `KU8-BANK-${manuscriptId.slice(0, 8).toUpperCase()}-${Date.now()}`
    const amount     = currency === 'NGN' ? 50000 : 50

    // Check if a pending bank-transfer payment already exists — upsert it
    const { data: existingPayment } = await serviceSupabase
      .from('payments')
      .select('id')
      .eq('manuscript_id', manuscriptId)
      .eq('payment_method', 'bank_transfer')
      .eq('status', 'pending')
      .single()

    if (existingPayment) {
      await serviceSupabase
        .from('payments')
        .update({ receipt_url: receiptUrl, currency, amount })
        .eq('id', existingPayment.id)
    } else {
      await serviceSupabase.from('payments').insert({
        manuscript_id: manuscriptId,
        author_id: user.id,
        amount,
        currency,
        payment_reference: paymentRef,
        payment_method: 'bank_transfer',
        receipt_url: receiptUrl,
        status: 'pending',
      })
    }

    return NextResponse.json({ success: true, receiptUrl })
  } catch (err) {
    console.error('[RECEIPT UPLOAD]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
