import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { ReviewPlatform } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { requestId, platform } = await req.json() as { requestId: string; platform: ReviewPlatform }

    if (!requestId || !platform) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const supabase = createServiceClient()

    await supabase
      .from('review_requests')
      .update({
        status: 'completed',
        platform_clicked: platform,
        completed_at: new Date().toISOString(),
      })
      .eq('id', requestId)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
