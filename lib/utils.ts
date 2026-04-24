import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Industry } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`
  return phone
}

export function getSmsTemplate(industry: Industry, businessName: string, customerName: string, reviewLink: string): string {
  const templates: Record<Industry, string> = {
    dealership: `Hi ${customerName}! Thanks for choosing ${businessName}. Could you take 60 seconds to share your experience? Your review helps others make confident decisions. ${reviewLink}`,
    hvac: `Hi ${customerName}, thanks for trusting ${businessName} with your home. We'd love your feedback — it only takes a minute! ${reviewLink}`,
    moving: `Hi ${customerName}! We hope your move went smoothly with ${businessName}. A quick review helps other families trust us. ${reviewLink}`,
    insurance: `Hi ${customerName}, thanks for working with ${businessName}. Did we answer your questions quickly? A short review means a lot to us. ${reviewLink}`,
    other: `Hi ${customerName}! Thanks for choosing ${businessName}. We'd love to hear about your experience. ${reviewLink}`,
  }
  return templates[industry]
}

export function getEmailSubject(industry: Industry, businessName: string): string {
  const subjects: Record<Industry, string> = {
    dealership: `How was your experience at ${businessName}?`,
    hvac: `Share your ${businessName} service experience`,
    moving: `How did your move go with ${businessName}?`,
    insurance: `A quick word about ${businessName}?`,
    other: `How was your experience with ${businessName}?`,
  }
  return subjects[industry]
}

export function percentage(value: number, total: number): number {
  if (total === 0) return 0
  return Math.round((value / total) * 100)
}
