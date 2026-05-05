import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { SocialPlatform } from '@/types'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL!

const OAUTH_CONFIGS: Record<SocialPlatform, { url: string; params: Record<string, string> }> = {
  instagram: {
    url: 'https://api.instagram.com/oauth/authorize',
    params: {
      client_id: process.env.META_APP_ID ?? '',
      scope: 'instagram_basic,instagram_manage_comments,instagram_manage_messages',
      response_type: 'code',
    },
  },
  facebook: {
    url: 'https://www.facebook.com/v19.0/dialog/oauth',
    params: {
      client_id: process.env.META_APP_ID ?? '',
      scope: 'pages_manage_posts,pages_read_engagement,pages_messaging,public_profile',
      response_type: 'code',
    },
  },
  twitter: {
    url: 'https://twitter.com/i/oauth2/authorize',
    params: {
      client_id: process.env.TWITTER_CLIENT_ID ?? '',
      scope: 'tweet.read tweet.write users.read dm.read dm.write offline.access',
      response_type: 'code',
      code_challenge_method: 'plain',
      // code_challenge set dynamically below
    },
  },
  tiktok: {
    url: 'https://www.tiktok.com/v2/auth/authorize/',
    params: {
      client_key: process.env.TIKTOK_CLIENT_KEY ?? '',
      scope: 'user.info.basic,video.list,comment.list,comment.create',
      response_type: 'code',
    },
  },
  linkedin: {
    url: 'https://www.linkedin.com/oauth/v2/authorization',
    params: {
      client_id: process.env.LINKEDIN_CLIENT_ID ?? '',
      scope: 'r_liteprofile w_member_social r_emailaddress',
      response_type: 'code',
    },
  },
}

export async function GET(
  req: NextRequest,
  { params }: { params: { platform: string } }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', APP_URL))

  const platform = params.platform as SocialPlatform
  const config = OAUTH_CONFIGS[platform]
  if (!config) return NextResponse.json({ error: 'Unsupported platform' }, { status: 400 })

  const callbackUrl = `${APP_URL}/api/social-bots/oauth/callback/${platform}`
  const state = Buffer.from(JSON.stringify({ userId: user.id, ts: Date.now() })).toString('base64')

  const queryParams = new URLSearchParams({
    ...config.params,
    redirect_uri: callbackUrl,
    state,
    ...(platform === 'twitter' ? { code_challenge: state } : {}),
  })

  return NextResponse.redirect(`${config.url}?${queryParams.toString()}`)
}
