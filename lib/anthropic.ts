import Anthropic from '@anthropic-ai/sdk'
import { Industry } from '@/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `You are a professional customer service manager writing responses to online reviews on behalf of local businesses. Your replies are:
- Warm, genuine, and specific to the review content
- Under 120 words
- Professional but not stiff
- For negative reviews: empathetic, apologetic, and include an offer to make it right
- For positive reviews: grateful and reinforce what the customer appreciated
- Never generic or templated-sounding
- Never defensive or argumentative
- End with an invitation for the customer to return or contact the business

You respond ONLY with the reply text — no subject line, no sign-off label, no extra explanation.`

export async function generateReviewReply(
  review: { text: string; rating: number; platform: string },
  business: { name: string; industry: Industry }
): Promise<string> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 300,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [
      {
        role: 'user',
        content: `Business: ${business.name} (${business.industry})
Platform: ${review.platform}
Star rating: ${review.rating}/5
Review text: "${review.text}"

Write a reply for this review.`,
      },
    ],
  })

  const block = response.content[0]
  return block.type === 'text' ? block.text : ''
}
