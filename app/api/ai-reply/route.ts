import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateReviewReply } from '@/lib/anthropic'
import type { ReviewPlatform, Industry } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if org has AI replies on their plan
    const { data: member } = await supabase
      .from('org_members')
      .select('org_id, organizations(name, industry, plan)')
      .eq('user_id', user.id)
      .single()

    if (!member) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    const org = member.organizations as unknown as { name: string; industry: Industry; plan: string }

    if (org.plan === 'starter') {
      return NextResponse.json({ error: 'AI replies require the Growth or Agency plan.' }, { status: 402 })
    }

    const { reviewText, rating, platform } = await req.json() as {
      reviewText: string
      rating: number
      platform: ReviewPlatform
    }

    if (!reviewText?.trim()) {
      return NextResponse.json({ error: 'Review text is required' }, { status: 400 })
    }

    const reply = await generateReviewReply(
      { text: reviewText, rating: Number(rating), platform },
      { name: org.name, industry: org.industry }
    )

    return NextResponse.json({ reply })
  } catch (error) {
    console.error('[ai-reply POST]', error)
    return NextResponse.json({ error: 'Failed to generate reply' }, { status: 500 })
  }
}
