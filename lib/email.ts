import { Resend } from 'resend'
import { Industry } from '@/types'
import { getEmailSubject } from './utils'

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return null
  return new Resend(apiKey)
}

export async function sendReviewEmail(
  to: string,
  customerName: string,
  businessName: string,
  industry: Industry,
  reviewLink: string
): Promise<{ success: boolean; id?: string; error?: string }> {
  const subject = getEmailSubject(industry, businessName)
  const resend = getResendClient()

  if (!resend) {
    return { success: false, error: 'RESEND_API_KEY is not configured' }
  }

  if (!process.env.RESEND_FROM_EMAIL) {
    return { success: false, error: 'RESEND_FROM_EMAIL is not configured' }
  }

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to,
      subject,
      html: buildEmailHtml(customerName, businessName, industry, reviewLink),
    })

    if (error) return { success: false, error: error.message }
    return { success: true, id: data?.id }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return { success: false, error: msg }
  }
}

function buildEmailHtml(
  customerName: string,
  businessName: string,
  industry: Industry,
  reviewLink: string
): string {
  const messages: Record<Industry, string> = {
    dealership: `We hope you enjoyed your experience at ${businessName}. Taking 60 seconds to share your feedback helps other customers make confident decisions.`,
    hvac: `We hope your recent service with ${businessName} exceeded your expectations. Your feedback helps us continue delivering quality work.`,
    moving: `We hope your move with ${businessName} went smoothly. A quick review helps other families trust us with their most important belongings.`,
    insurance: `Thank you for working with ${businessName}. Did we answer your questions clearly and quickly? A short review makes a huge difference.`,
    other: `We hope you had a great experience with ${businessName}. Sharing your feedback only takes a minute.`,
  }

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #1a1a1a;">
  <h2 style="margin-bottom: 8px;">Hi ${customerName},</h2>
  <p style="color: #444; line-height: 1.6;">${messages[industry]}</p>
  <div style="margin: 32px 0;">
    <a href="${reviewLink}" style="background: #16a34a; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
      Leave a Review ⭐
    </a>
  </div>
  <p style="color: #888; font-size: 14px;">It only takes 60 seconds. Thank you for your time!</p>
  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
  <p style="color: #aaa; font-size: 12px;">You're receiving this because you recently did business with ${businessName}. If you have questions, please contact them directly.</p>
</body>
</html>`
}
