import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendSms } from '@/lib/twilio'
import { sendReviewEmail } from '@/lib/email'
import { getSmsTemplate, formatPhone } from '@/lib/utils'
import { nanoid } from 'nanoid'
import type { Organization, Industry, RequestChannel } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { orgId, name, contact, channel } = body as {
      orgId: string
      name: string
      contact: string
      channel: RequestChannel
    }

    if (!orgId || !name || !contact || !channel) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabase = createServiceClient()

    // Get org details and check credits
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .select('*')
      .eq('id', orgId)
      .single()

    if (orgError || !org) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    const organization = org as Organization

    if (channel === 'sms' && organization.sms_credits <= 0) {
      return NextResponse.json({ error: 'No SMS credits remaining. Please upgrade your plan.' }, { status: 402 })
    }

    // Upsert customer
    const { data: customer } = await supabase
      .from('customers')
      .upsert(
        {
          org_id: orgId,
          name,
          phone: channel === 'sms' ? formatPhone(contact) : null,
          email: channel === 'email' ? contact : null,
        },
        { onConflict: 'org_id,phone', ignoreDuplicates: false }
      )
      .select()
      .single()

    const token = nanoid(20)
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const reviewLink = `${appUrl}/review/${token}`

    // Create review request record
    const { data: reviewRequest, error: reqError } = await supabase
      .from('review_requests')
      .insert({
        org_id: orgId,
        customer_id: customer?.id ?? null,
        token,
        channel,
        status: 'sent',
        sent_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (reqError) {
      return NextResponse.json({ error: 'Failed to create request record' }, { status: 500 })
    }

    // Send the message
    let sendResult: { success: boolean; error?: string }

    if (channel === 'sms') {
      const phone = formatPhone(contact)
      const message = getSmsTemplate(organization.industry as Industry, organization.name, name, reviewLink)
      sendResult = await sendSms(phone, message)

      if (sendResult.success) {
        // Deduct SMS credit
        await supabase
          .from('organizations')
          .update({ sms_credits: organization.sms_credits - 1 })
          .eq('id', orgId)
      }
    } else {
      sendResult = await sendReviewEmail(contact, name, organization.name, organization.industry as Industry, reviewLink)
    }

    if (!sendResult.success) {
      await supabase
        .from('review_requests')
        .update({ status: 'failed' })
        .eq('id', reviewRequest.id)

      return NextResponse.json({ error: sendResult.error ?? 'Failed to send message' }, { status: 500 })
    }

    return NextResponse.json({ success: true, requestId: reviewRequest.id })
  } catch (error) {
    console.error('[review-requests POST]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
