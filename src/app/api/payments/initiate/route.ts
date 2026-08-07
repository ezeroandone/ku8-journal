import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

async function getSeerBitToken(): Promise<string> {
  const publicKey = process.env.NEXT_PUBLIC_SEERBIT_PUBLIC_KEY!
  const secretKey = process.env.SEERBIT_SECRET_KEY!

  // SeerBit uses base64 encode of "secretKey.publicKey"
  const credentials = Buffer.from(`${secretKey}.${publicKey}`).toString('base64')

  const res = await fetch('https://seerbitapi.com/api/v2/encrypt/keys', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${credentials}`,
    },
  })

  if (!res.ok) {
    throw new Error(`SeerBit auth failed: ${res.status}`)
  }

  const data = await res.json()
  return data.data?.EncryptedSecKey?.encryptedKey ?? ''
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { manuscriptId, currency = 'NGN' } = body as {
      manuscriptId: string
      currency: 'NGN' | 'USD'
    }

    // Verify manuscript exists, belongs to user, and is ACCEPTED_PENDING_PAYMENT
    const { data: manuscript, error: mError } = await supabase
      .from('manuscripts')
      .select('*, profiles(full_name, email)')
      .eq('id', manuscriptId)
      .eq('author_id', user.id)
      .eq('status', 'ACCEPTED_PENDING_PAYMENT')
      .single()

    if (mError || !manuscript) {
      return NextResponse.json(
        { error: 'Manuscript not found or not eligible for payment.' },
        { status: 400 }
      )
    }

    const profile = Array.isArray(manuscript.profiles)
      ? manuscript.profiles[0]
      : manuscript.profiles

    const amount = currency === 'NGN' ? 50000 : 50
    const paymentReference = `KU8-PAY-${manuscriptId.slice(0, 8).toUpperCase()}-${Date.now()}`
    const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/author/manuscripts/${manuscriptId}?payment=success`

    // Get SeerBit auth token
    const token = await getSeerBitToken()

    // Initiate payment
    const seerbitRes = await fetch('https://seerbitapi.com/api/v2/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        publicKey: process.env.NEXT_PUBLIC_SEERBIT_PUBLIC_KEY,
        amount: String(amount),
        currency,
        country: currency === 'NGN' ? 'NG' : 'US',
        paymentReference,
        email: profile?.email ?? user.email,
        fullName: profile?.full_name ?? 'Author',
        callbackUrl,
        description: `APC — KU8+ Journal — ${manuscript.title?.slice(0, 50)}`,
      }),
    })

    if (!seerbitRes.ok) {
      const errData = await seerbitRes.json().catch(() => ({}))
      return NextResponse.json(
        { error: errData.message ?? 'SeerBit payment initiation failed.' },
        { status: 502 }
      )
    }

    const seerbitData = await seerbitRes.json()
    const redirectLink =
      seerbitData.data?.payments?.redirectLink ??
      seerbitData.data?.redirectLink

    if (!redirectLink) {
      return NextResponse.json({ error: 'No redirect link from SeerBit.' }, { status: 502 })
    }

    // Record pending payment
    await supabase.from('payments').insert({
      manuscript_id: manuscriptId,
      author_id: user.id,
      amount,
      currency,
      payment_reference: paymentReference,
      status: 'pending',
    })

    return NextResponse.json({ redirectLink, paymentReference })
  } catch (err: unknown) {
    console.error('[PAYMENT INITIATE]', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
