export type Industry = 'dealership' | 'hvac' | 'moving' | 'insurance' | 'other'
export type Plan = 'starter' | 'growth' | 'agency'
export type OrgRole = 'owner' | 'admin' | 'member'
export type RequestChannel = 'sms' | 'email'
export type RequestStatus = 'sent' | 'clicked' | 'completed' | 'failed'
export type ReviewPlatform = 'google' | 'yelp' | 'facebook'
export type SocialPlatform = 'instagram' | 'twitter' | 'facebook' | 'tiktok' | 'linkedin'
export type InteractionType = 'comment_reply' | 'mention_reply' | 'post_comment' | 'dm_reply'
export type InteractionStatus = 'pending' | 'sent' | 'failed' | 'skipped'
export type BotTone = 'friendly' | 'professional' | 'casual' | 'witty' | 'empathetic'

export interface Organization {
  id: string
  name: string
  industry: Industry
  slug: string
  google_place_id: string | null
  yelp_url: string | null
  facebook_url: string | null
  plan: Plan
  sms_credits: number
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  created_at: string
}

export interface OrgMember {
  id: string
  org_id: string
  user_id: string
  role: OrgRole
  created_at: string
}

export interface Customer {
  id: string
  org_id: string
  name: string
  phone: string | null
  email: string | null
  tags: string[]
  created_at: string
}

export interface ReviewRequest {
  id: string
  org_id: string
  customer_id: string | null
  token: string
  channel: RequestChannel
  status: RequestStatus
  platform_clicked: ReviewPlatform | null
  sent_at: string
  clicked_at: string | null
  completed_at: string | null
  customer?: Customer
}

export interface DashboardStats {
  totalSent30d: number
  clickRate: number
  completed30d: number
  smsCreditsLeft: number
}

export const INDUSTRY_LABELS: Record<Industry, string> = {
  dealership: 'Auto Dealership',
  hvac: 'HVAC',
  moving: 'Moving Company',
  insurance: 'Insurance Agency',
  other: 'Other',
}

export const PLAN_LIMITS: Record<Plan, { smsPerMonth: number; locations: number; aiReplies: boolean; whiteLabel: boolean }> = {
  starter: { smsPerMonth: 100, locations: 1, aiReplies: false, whiteLabel: false },
  growth: { smsPerMonth: 500, locations: 3, aiReplies: true, whiteLabel: false },
  agency: { smsPerMonth: -1, locations: -1, aiReplies: true, whiteLabel: true },
}

export const PLAN_PRICES: Record<Plan, number> = {
  starter: 49,
  growth: 99,
  agency: 249,
}

export interface BotPersona {
  id: string
  org_id: string
  name: string
  tone: BotTone
  instructions: string
  avatar_url: string | null
  is_active: boolean
  created_at: string
}

export interface SocialAccount {
  id: string
  org_id: string
  platform: SocialPlatform
  handle: string
  platform_user_id: string
  access_token: string
  refresh_token: string | null
  token_expires_at: string | null
  is_active: boolean
  reply_to_comments: boolean
  reply_to_mentions: boolean
  comment_on_others: boolean
  reply_to_dms: boolean
  created_at: string
}

export interface SocialInteraction {
  id: string
  org_id: string
  social_account_id: string | null
  persona_id: string | null
  platform: SocialPlatform
  interaction_type: InteractionType
  external_post_id: string
  external_comment_id: string | null
  author_handle: string
  original_content: string
  bot_response: string | null
  status: InteractionStatus
  error_message: string | null
  created_at: string
}

export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  instagram: 'Instagram',
  twitter: 'Twitter / X',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
}

export const INTERACTION_TYPE_LABELS: Record<InteractionType, string> = {
  comment_reply: 'Comment Reply',
  mention_reply: 'Mention Reply',
  post_comment: 'Post Comment',
  dm_reply: 'DM Reply',
}

export const BOT_TONE_LABELS: Record<BotTone, string> = {
  friendly: 'Friendly',
  professional: 'Professional',
  casual: 'Casual',
  witty: 'Witty',
  empathetic: 'Empathetic',
}
