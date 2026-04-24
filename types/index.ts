export type Industry = 'dealership' | 'hvac' | 'moving' | 'insurance' | 'other'
export type Plan = 'starter' | 'growth' | 'agency'
export type OrgRole = 'owner' | 'admin' | 'member'
export type RequestChannel = 'sms' | 'email'
export type RequestStatus = 'sent' | 'clicked' | 'completed' | 'failed'
export type ReviewPlatform = 'google' | 'yelp' | 'facebook'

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
