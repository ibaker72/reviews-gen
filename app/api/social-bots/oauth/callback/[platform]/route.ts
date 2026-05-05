import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { SocialPlatform } from '@/types'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL!

function serviceClient() {
  return createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

// ── Token exchange per platform ───────────────────────────────────────────────

async function exchangeMetaCode(platform: 'instagram' | 'facebook', code: string, redirectUri: string) {
  const res = await fetch('https://graph.facebook.com/v19.0/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.META_APP_ID!,
      client_secret: process.env.META_APP_SECRET!,
      redirect_uri: redirectUri,
      code,
    }),
  })
  return res.json()
}

async function exchangeTwitterCode(code: string, redirectUri: string, codeChallenge: string) {
  const credentials = Buffer.from(`${process.env.TWITTER_CLIENT_ID}:${process.env.TWITTER_CLIENT_SECRET}`).toString('base64')
  const res = await fetch('https://api.twitter.com/2/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
      code_verifier: codeChallenge,
    }),
  })
  return res.json()
}

async function exchangeTikTokCode(code: string, redirectUri: string) {
  const res = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY!,
      client_secret: process.env.TIKTOK_CLIENT_SECRET!,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }),
  })
  return res.json()
}

async function exchangeLinkedInCode(code: string, redirectUri: string) {
  const res = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: process.env.LINKEDIN_CLIENT_ID!,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET!,
    }),
  })
  return res.json()
}

// ── User info fetchers ────────────────────────────────────────────────────────

async function getMetaUser(accessToken: string) {
  const res = await fetch(`https://graph.facebook.com/me?fields=id,name&access_token=${accessToken}`)
  return res.json()
}

async function getTwitterUser(accessToken: string) {
  const res = await fetch('https://api.twitter.com/2/users/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  const json = await res.json()
  return json.data
}

async function getTikTokUser(accessToken: string) {
  const res = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  const json = await res.json()
  return json.data?.user
}

async function getLinkedInUser(accessToken: string) {
  const res = await fetch('https://api.linkedin.com/v2/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return res.json()
}

// ── Callback handler ──────────────────────────────────────────────────────────

export async function GET(
  req: NextRequest,
  { params }: { params: { platform: string } }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', APP_URL))

  const platform = params.platform as SocialPlatform
  const { searchParams } = new URL(req.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  if (error || !code) {
    return NextResponse.redirect(new URL('/dashboard/social-bots/accounts?error=oauth_denied', APP_URL))
  }

  const redirectUri = `${APP_URL}/api/social-bots/oauth/callback/${platform}`
  const state = searchParams.get('state') ?? ''

  try {
    let accessToken = ''
    let refreshToken: string | null = null
    let expiresAt: string | null = null
    let platformUserId = ''
    let handle = ''

    if (platform === 'instagram' || platform === 'facebook') {
      const tokens = await exchangeMetaCode(platform, code, redirectUri)
      accessToken = tokens.access_token
      const meUser = await getMetaUser(accessToken)
      platformUserId = meUser.id
      handle = meUser.name
    } else if (platform === 'twitter') {
      const tokens = await exchangeTwitterCode(code, redirectUri, state)
      accessToken = tokens.access_token
      refreshToken = tokens.refresh_token ?? null
      const twitterUser = await getTwitterUser(accessToken)
      platformUserId = twitterUser.id
      handle = `@${twitterUser.username}`
    } else if (platform === 'tiktok') {
      const tokens = await exchangeTikTokCode(code, redirectUri)
      accessToken = tokens.access_token
      refreshToken = tokens.refresh_token ?? null
      expiresAt = tokens.expires_in
        ? new Date(Date.now() + tokens.expires_in * 1000).toISOString()
        : null
      const tiktokUser = await getTikTokUser(accessToken)
      platformUserId = tiktokUser.open_id
      handle = tiktokUser.display_name
    } else if (platform === 'linkedin') {
      const tokens = await exchangeLinkedInCode(code, redirectUri)
      accessToken = tokens.access_token
      expiresAt = tokens.expires_in
        ? new Date(Date.now() + tokens.expires_in * 1000).toISOString()
        : null
      const liUser = await getLinkedInUser(accessToken)
      platformUserId = liUser.id
      handle = `${liUser.localizedFirstName} ${liUser.localizedLastName}`
    } else {
      return NextResponse.redirect(new URL('/dashboard/social-bots/accounts?error=unsupported', APP_URL))
    }

    const { data: membership } = await supabase
      .from('org_members')
      .select('org_id')
      .eq('user_id', user.id)
      .single()

    if (!membership) throw new Error('No org found')

    const db = serviceClient()
    await db.from('social_accounts').upsert(
      {
        org_id: membership.org_id,
        platform,
        handle,
        platform_user_id: platformUserId,
        access_token: accessToken,
        refresh_token: refreshToken,
        token_expires_at: expiresAt,
        is_active: true,
      },
      { onConflict: 'org_id,platform,platform_user_id' }
    )

    return NextResponse.redirect(new URL('/dashboard/social-bots/accounts?connected=1', APP_URL))
  } catch (err) {
    console.error('OAuth callback error:', err)
    return NextResponse.redirect(new URL('/dashboard/social-bots/accounts?error=oauth_failed', APP_URL))
  }
}
