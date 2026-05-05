import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { SocialPlatform, InteractionType, BotPersona, SocialAccount } from '@/types'
import { generateSocialResponse } from '@/lib/social-bots/ai-responder'
import { postBotResponse } from '@/lib/social-bots/platforms'
import { createHmac } from 'crypto'

function serviceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

// ── Signature verification ────────────────────────────────────────────────────

function verifyMetaSignature(body: string, signature: string): boolean {
  const expected = createHmac('sha256', process.env.META_APP_SECRET ?? '')
    .update(body)
    .digest('hex')
  return signature === `sha256=${expected}`
}

function verifyTwitterCRC(token: string): string {
  return createHmac('sha256', process.env.TWITTER_CLIENT_SECRET ?? '')
    .update(token)
    .digest('base64')
}

// ── Event parsers → normalized event format ───────────────────────────────────

interface NormalizedEvent {
  platformUserId: string
  interactionType: InteractionType
  postId: string
  commentId?: string
  authorId?: string
  authorHandle: string
  content: string
  postCaption?: string
  videoId?: string
}

function parseInstagramEvent(body: Record<string, unknown>): NormalizedEvent[] {
  const events: NormalizedEvent[] = []
  const entry = (body.entry as Record<string, unknown>[])?.[0]
  const messaging = entry?.messaging as Record<string, unknown>[] | undefined
  const changes = entry?.changes as Record<string, unknown>[] | undefined

  // DM
  if (messaging) {
    for (const msg of messaging) {
      const sender = msg.sender as { id: string }
      const message = msg.message as { text?: string; mid?: string }
      if (message?.text) {
        events.push({
          platformUserId: (entry?.id as string) ?? '',
          interactionType: 'dm_reply',
          postId: message.mid ?? '',
          authorId: sender.id,
          authorHandle: sender.id,
          content: message.text,
        })
      }
    }
  }

  // Comment / mention
  if (changes) {
    for (const change of changes) {
      const value = change.value as Record<string, unknown>
      if (change.field === 'comments' || change.field === 'mentions') {
        events.push({
          platformUserId: (entry?.id as string) ?? '',
          interactionType: change.field === 'mentions' ? 'mention_reply' : 'comment_reply',
          postId: (value.media_id as string) ?? '',
          commentId: value.id as string,
          authorId: (value.from as Record<string, string>)?.id,
          authorHandle: (value.from as Record<string, string>)?.username ?? 'user',
          content: value.text as string ?? '',
        })
      }
    }
  }

  return events
}

function parseFacebookEvent(body: Record<string, unknown>): NormalizedEvent[] {
  const events: NormalizedEvent[] = []
  const entries = body.entry as Record<string, unknown>[]
  for (const entry of entries ?? []) {
    const messaging = entry.messaging as Record<string, unknown>[] | undefined
    const changes = entry.changes as Record<string, unknown>[] | undefined

    if (messaging) {
      for (const msg of messaging) {
        const sender = msg.sender as { id: string }
        const message = msg.message as { text?: string; mid?: string }
        if (message?.text) {
          events.push({
            platformUserId: (entry.id as string) ?? '',
            interactionType: 'dm_reply',
            postId: message.mid ?? '',
            authorId: sender.id,
            authorHandle: sender.id,
            content: message.text,
          })
        }
      }
    }

    if (changes) {
      for (const change of changes) {
        const value = change.value as Record<string, unknown>
        if (change.field === 'feed' && value.item === 'comment') {
          events.push({
            platformUserId: (entry.id as string) ?? '',
            interactionType: 'comment_reply',
            postId: (value.post_id as string) ?? '',
            commentId: value.comment_id as string,
            authorId: (value.from as Record<string, string>)?.id,
            authorHandle: (value.from as Record<string, string>)?.name ?? 'user',
            content: value.message as string ?? '',
          })
        }
      }
    }
  }
  return events
}

function parseTwitterEvent(body: Record<string, unknown>): NormalizedEvent[] {
  const events: NormalizedEvent[] = []
  const forUserId = body.for_user_id as string

  const tweets = body.tweet_create_events as Record<string, unknown>[]
  for (const tweet of tweets ?? []) {
    const replyData = tweet.in_reply_to_status_id_str as string | undefined
    const quotedTweet = tweet.quoted_status as Record<string, unknown> | undefined
    const user = tweet.user as Record<string, string>

    if (replyData) {
      events.push({
        platformUserId: forUserId,
        interactionType: 'mention_reply',
        postId: tweet.id_str as string,
        commentId: tweet.id_str as string,
        authorHandle: `@${user.screen_name}`,
        content: tweet.text as string ?? '',
      })
    }
  }

  const dmEvents = body.direct_message_events as Record<string, unknown>[]
  for (const dm of dmEvents ?? []) {
    const msgCreate = dm.message_create as Record<string, unknown>
    const senderId = (msgCreate.sender_id as string)
    if (senderId === forUserId) continue // skip outgoing
    events.push({
      platformUserId: forUserId,
      interactionType: 'dm_reply',
      postId: dm.id as string,
      authorId: senderId,
      authorHandle: senderId,
      content: (msgCreate.message_data as Record<string, string>)?.text ?? '',
    })
  }

  return events
}

function parseTikTokEvent(body: Record<string, unknown>): NormalizedEvent[] {
  const events: NormalizedEvent[] = []
  const comments = body.comments as Record<string, unknown>[]
  for (const comment of comments ?? []) {
    events.push({
      platformUserId: body.owner_open_id as string,
      interactionType: 'comment_reply',
      postId: comment.video_id as string,
      videoId: comment.video_id as string,
      commentId: comment.id as string,
      authorId: comment.open_id as string,
      authorHandle: comment.display_name as string ?? 'user',
      content: comment.text as string ?? '',
    })
  }
  return events
}

function parseLinkedInEvent(body: Record<string, unknown>): NormalizedEvent[] {
  const events: NormalizedEvent[] = []
  const elements = body.elements as Record<string, unknown>[]
  for (const el of elements ?? []) {
    const activity = el.activity as string ?? ''
    if (activity.includes('COMMENT')) {
      events.push({
        platformUserId: (el.organizationalTarget as string) ?? '',
        interactionType: 'comment_reply',
        postId: (el.objectUrn as string) ?? '',
        commentId: (el.subEntityUrn as string) ?? '',
        authorHandle: 'linkedin-user',
        content: '',
      })
    }
  }
  return events
}

// ── Core bot logic ────────────────────────────────────────────────────────────

async function handleEvents(platform: SocialPlatform, events: NormalizedEvent[]) {
  const db = serviceClient()

  for (const event of events) {
    // Find matching social account
    const { data: account } = await db
      .from('social_accounts')
      .select('*')
      .eq('platform', platform)
      .eq('platform_user_id', event.platformUserId)
      .eq('is_active', true)
      .single()

    if (!account) continue

    // Check if this interaction type is enabled
    const typeEnabled: Record<InteractionType, boolean> = {
      comment_reply: account.reply_to_comments,
      mention_reply: account.reply_to_mentions,
      post_comment: account.comment_on_others,
      dm_reply: account.reply_to_dms,
    }
    if (!typeEnabled[event.interactionType]) continue

    // Get active persona for this org
    const { data: persona } = await db
      .from('bot_personas')
      .select('*')
      .eq('org_id', account.org_id)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!persona) continue

    // Log interaction as pending
    const { data: interaction } = await db
      .from('social_interactions')
      .insert({
        org_id: account.org_id,
        social_account_id: account.id,
        persona_id: persona.id,
        platform,
        interaction_type: event.interactionType,
        external_post_id: event.postId,
        external_comment_id: event.commentId ?? null,
        author_handle: event.authorHandle,
        original_content: event.content,
        status: 'pending',
      })
      .select()
      .single()

    if (!interaction) continue

    try {
      const botResponse = await generateSocialResponse(
        persona as BotPersona,
        platform,
        event.interactionType,
        {
          authorHandle: event.authorHandle,
          originalContent: event.content,
          postCaption: event.postCaption,
        }
      )

      const result = await postBotResponse(
        account as SocialAccount,
        event.interactionType,
        botResponse,
        {
          postId: event.postId,
          commentId: event.commentId,
          authorId: event.authorId,
          videoId: event.videoId,
        }
      )

      await db
        .from('social_interactions')
        .update({
          bot_response: botResponse,
          status: result.success ? 'sent' : 'failed',
          error_message: result.error ?? null,
        })
        .eq('id', interaction.id)
    } catch (err) {
      await db
        .from('social_interactions')
        .update({ status: 'failed', error_message: String(err) })
        .eq('id', interaction.id)
    }
  }
}

// ── Route handlers ────────────────────────────────────────────────────────────

export async function GET(
  req: NextRequest,
  { params }: { params: { platform: string } }
) {
  const { searchParams } = new URL(req.url)

  // Meta hub verification
  if (params.platform === 'instagram' || params.platform === 'facebook') {
    const mode = searchParams.get('hub.mode')
    const token = searchParams.get('hub.verify_token')
    const challenge = searchParams.get('hub.challenge')
    if (mode === 'subscribe' && token === process.env.META_WEBHOOK_VERIFY_TOKEN) {
      return new NextResponse(challenge, { status: 200 })
    }
    return new NextResponse('Forbidden', { status: 403 })
  }

  // Twitter CRC challenge
  if (params.platform === 'twitter') {
    const crcToken = searchParams.get('crc_token')
    if (!crcToken) return new NextResponse('Bad Request', { status: 400 })
    const hash = verifyTwitterCRC(crcToken)
    return NextResponse.json({ response_token: `sha256=${hash}` })
  }

  return new NextResponse('OK', { status: 200 })
}

export async function POST(
  req: NextRequest,
  { params }: { params: { platform: string } }
) {
  const platform = params.platform as SocialPlatform
  const rawBody = await req.text()

  // Verify Meta signature
  if (platform === 'instagram' || platform === 'facebook') {
    const sig = req.headers.get('x-hub-signature-256') ?? ''
    if (!verifyMetaSignature(rawBody, sig)) {
      return new NextResponse('Invalid signature', { status: 401 })
    }
  }

  let body: Record<string, unknown>
  try {
    body = JSON.parse(rawBody)
  } catch {
    return new NextResponse('Invalid JSON', { status: 400 })
  }

  let events: NormalizedEvent[] = []
  if (platform === 'instagram') events = parseInstagramEvent(body)
  else if (platform === 'facebook') events = parseFacebookEvent(body)
  else if (platform === 'twitter') events = parseTwitterEvent(body)
  else if (platform === 'tiktok') events = parseTikTokEvent(body)
  else if (platform === 'linkedin') events = parseLinkedInEvent(body)

  // Handle async — return 200 immediately so platform doesn't retry
  handleEvents(platform, events).catch(console.error)

  return new NextResponse('OK', { status: 200 })
}
