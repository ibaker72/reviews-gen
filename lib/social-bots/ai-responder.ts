import Anthropic from '@anthropic-ai/sdk'
import { BotPersona, SocialPlatform, InteractionType, BotTone } from '@/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const TONE_DESCRIPTORS: Record<BotTone, string> = {
  friendly: 'warm, approachable, and conversational — like talking to a helpful friend',
  professional: 'polished and business-appropriate, confident but courteous',
  casual: 'relaxed and informal, use contractions, keep it light',
  witty: 'clever and playful, can use light humor when appropriate, never sarcastic',
  empathetic: 'understanding and compassionate, acknowledge feelings before offering solutions',
}

const PLATFORM_GUIDANCE: Record<SocialPlatform, string> = {
  instagram: 'Keep it under 300 characters ideally. Emojis are welcome. Casual tone fits well.',
  twitter: 'Under 280 characters total. Be punchy and direct. Hashtags only if they add value.',
  facebook: 'Up to a paragraph is fine. Conversational. Can be slightly longer than other platforms.',
  tiktok: 'Very casual, short, energetic. Gen-Z friendly. Emojis encouraged.',
  linkedin: 'Professional and thoughtful. Can be 2-3 sentences. No slang.',
}

const INTERACTION_CONTEXT: Record<InteractionType, string> = {
  comment_reply: 'Someone commented on a post. Reply to their comment naturally.',
  mention_reply: 'Someone mentioned or tagged the account. Acknowledge and respond warmly.',
  post_comment: 'Proactively leaving a comment on someone else\'s post. Be genuine, not salesy.',
  dm_reply: 'Responding to a direct message. Be helpful and direct.',
}

function buildSystemPrompt(persona: BotPersona, platform: SocialPlatform): string {
  return `You are ${persona.name}, a social media bot with a ${persona.tone} personality.

Your tone is: ${TONE_DESCRIPTORS[persona.tone]}

Platform: ${SOCIAL_PLATFORM_LABELS[platform]}
Platform guidance: ${PLATFORM_GUIDANCE[platform]}

${persona.instructions ? `Additional persona instructions:\n${persona.instructions}\n` : ''}
Rules:
- NEVER mention being an AI or bot
- NEVER be promotional or salesy unless directly asked about products/services
- NEVER use generic filler like "Great question!" or "Thanks for sharing!"
- Stay in character as ${persona.name} at all times
- Respond ONLY with the reply text — no quotes, no labels, no explanation`
}

export async function generateSocialResponse(
  persona: BotPersona,
  platform: SocialPlatform,
  interactionType: InteractionType,
  context: {
    authorHandle: string
    originalContent: string
    postCaption?: string
  }
): Promise<string> {
  const systemPrompt = buildSystemPrompt(persona, platform)

  const userMessage = `${INTERACTION_CONTEXT[interactionType]}

Author: @${context.authorHandle}
${context.postCaption ? `Post caption: "${context.postCaption}"\n` : ''}Their message: "${context.originalContent}"

Write your response as ${persona.name}.`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 200,
    system: [
      {
        type: 'text',
        text: systemPrompt,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [{ role: 'user', content: userMessage }],
  })

  const block = response.content[0]
  return block.type === 'text' ? block.text.trim() : ''
}

// pulled out to avoid circular import
const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  instagram: 'Instagram',
  twitter: 'Twitter / X',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
}
