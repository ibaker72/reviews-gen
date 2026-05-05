import { SocialAccount, InteractionType } from '@/types'

export interface PostResult {
  success: boolean
  externalId?: string
  error?: string
}

// ── Instagram (Meta Graph API) ────────────────────────────────────────────────

async function instagramReplyToComment(
  account: SocialAccount,
  commentId: string,
  text: string
): Promise<PostResult> {
  const res = await fetch(
    `https://graph.facebook.com/v19.0/${commentId}/replies`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, access_token: account.access_token }),
    }
  )
  const data = await res.json()
  if (!res.ok) return { success: false, error: data.error?.message }
  return { success: true, externalId: data.id }
}

async function instagramSendDM(
  account: SocialAccount,
  recipientId: string,
  text: string
): Promise<PostResult> {
  const res = await fetch(
    `https://graph.facebook.com/v19.0/me/messages`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: { text },
        access_token: account.access_token,
      }),
    }
  )
  const data = await res.json()
  if (!res.ok) return { success: false, error: data.error?.message }
  return { success: true, externalId: data.message_id }
}

// ── Twitter / X (API v2) ──────────────────────────────────────────────────────

async function twitterReply(
  account: SocialAccount,
  inReplyToTweetId: string,
  text: string
): Promise<PostResult> {
  const res = await fetch('https://api.twitter.com/2/tweets', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${account.access_token}`,
    },
    body: JSON.stringify({
      text,
      reply: { in_reply_to_tweet_id: inReplyToTweetId },
    }),
  })
  const data = await res.json()
  if (!res.ok) return { success: false, error: data.detail || data.title }
  return { success: true, externalId: data.data?.id }
}

async function twitterDM(
  account: SocialAccount,
  participantId: string,
  text: string
): Promise<PostResult> {
  const res = await fetch(`https://api.twitter.com/2/dm_conversations/with/${participantId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${account.access_token}`,
    },
    body: JSON.stringify({ text }),
  })
  const data = await res.json()
  if (!res.ok) return { success: false, error: data.detail || data.title }
  return { success: true, externalId: data.data?.dm_conversation_id }
}

// ── Facebook (Meta Graph API) ─────────────────────────────────────────────────

async function facebookReplyToComment(
  account: SocialAccount,
  commentId: string,
  text: string
): Promise<PostResult> {
  const res = await fetch(
    `https://graph.facebook.com/v19.0/${commentId}/comments`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, access_token: account.access_token }),
    }
  )
  const data = await res.json()
  if (!res.ok) return { success: false, error: data.error?.message }
  return { success: true, externalId: data.id }
}

async function facebookSendDM(
  account: SocialAccount,
  recipientId: string,
  text: string
): Promise<PostResult> {
  const res = await fetch(
    `https://graph.facebook.com/v19.0/me/messages`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: { text },
        access_token: account.access_token,
      }),
    }
  )
  const data = await res.json()
  if (!res.ok) return { success: false, error: data.error?.message }
  return { success: true, externalId: data.message_id }
}

// ── TikTok (TikTok API v2) ────────────────────────────────────────────────────

async function tiktokReplyToComment(
  account: SocialAccount,
  videoId: string,
  commentId: string,
  text: string
): Promise<PostResult> {
  const res = await fetch('https://open.tiktokapis.com/v2/comment/reply/create/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      Authorization: `Bearer ${account.access_token}`,
    },
    body: JSON.stringify({ video_id: videoId, parent_comment_id: commentId, text }),
  })
  const data = await res.json()
  if (data.error?.code !== 'ok') return { success: false, error: data.error?.message }
  return { success: true, externalId: data.data?.comment?.id }
}

// ── LinkedIn (LinkedIn API v2) ────────────────────────────────────────────────

async function linkedinReplyToComment(
  account: SocialAccount,
  postUrn: string,
  commentUrn: string,
  text: string
): Promise<PostResult> {
  const res = await fetch(
    `https://api.linkedin.com/v2/socialActions/${encodeURIComponent(postUrn)}/comments/${encodeURIComponent(commentUrn)}/comments`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${account.access_token}`,
        'X-Restli-Protocol-Version': '2.0.0',
      },
      body: JSON.stringify({
        actor: `urn:li:person:${account.platform_user_id}`,
        message: { text },
      }),
    }
  )
  const data = await res.json()
  if (!res.ok) return { success: false, error: data.message }
  return { success: true, externalId: data.id }
}

async function linkedinSendMessage(
  account: SocialAccount,
  recipientUrn: string,
  text: string
): Promise<PostResult> {
  const res = await fetch('https://api.linkedin.com/v2/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${account.access_token}`,
    },
    body: JSON.stringify({
      recipients: { values: [{ person: { id: recipientUrn } }] },
      subject: '',
      body: text,
    }),
  })
  if (!res.ok) {
    const data = await res.json()
    return { success: false, error: data.message }
  }
  return { success: true }
}

// ── Unified dispatcher ────────────────────────────────────────────────────────

export async function postBotResponse(
  account: SocialAccount,
  interactionType: InteractionType,
  text: string,
  ids: {
    postId: string
    commentId?: string
    authorId?: string
    videoId?: string
  }
): Promise<PostResult> {
  const { postId, commentId, authorId, videoId } = ids

  switch (account.platform) {
    case 'instagram':
      if (interactionType === 'dm_reply' && authorId)
        return instagramSendDM(account, authorId, text)
      if (commentId)
        return instagramReplyToComment(account, commentId, text)
      return { success: false, error: 'Missing commentId for Instagram reply' }

    case 'twitter':
      if (interactionType === 'dm_reply' && authorId)
        return twitterDM(account, authorId, text)
      return twitterReply(account, postId, text)

    case 'facebook':
      if (interactionType === 'dm_reply' && authorId)
        return facebookSendDM(account, authorId, text)
      if (commentId)
        return facebookReplyToComment(account, commentId, text)
      return { success: false, error: 'Missing commentId for Facebook reply' }

    case 'tiktok':
      if (!videoId || !commentId)
        return { success: false, error: 'Missing videoId or commentId for TikTok reply' }
      return tiktokReplyToComment(account, videoId, commentId, text)

    case 'linkedin':
      if (interactionType === 'dm_reply' && authorId)
        return linkedinSendMessage(account, authorId, text)
      if (commentId)
        return linkedinReplyToComment(account, postId, commentId, text)
      return { success: false, error: 'Missing commentId for LinkedIn reply' }

    default:
      return { success: false, error: 'Unsupported platform' }
  }
}
