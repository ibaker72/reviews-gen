import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import { ReviewPlatformSelector } from '@/components/review/ReviewPlatformSelector'
import { Star } from 'lucide-react'
import type { Organization, ReviewRequest } from '@/types'

interface ReviewPageProps {
  params: { token: string }
}

export default async function ReviewPage({ params }: ReviewPageProps) {
  const supabase = createServiceClient()

  const { data: request } = await supabase
    .from('review_requests')
    .select('*, organizations(*)')
    .eq('token', params.token)
    .single()

  if (!request) notFound()

  // Mark as clicked if first visit
  if (request.status === 'sent') {
    await supabase
      .from('review_requests')
      .update({ status: 'clicked', clicked_at: new Date().toISOString() })
      .eq('id', request.id)
  }

  const req = request as ReviewRequest & { organizations: Organization }
  const org = req.organizations

  type PlatformOption = {
    id: 'google' | 'yelp' | 'facebook'
    name: string
    emoji: string
    color: string
    textColor: string
    url: string
  }

  const platforms: PlatformOption[] = [
    org.google_place_id
      ? {
          id: 'google' as const,
          name: 'Google',
          emoji: '🔍',
          color: 'bg-white border-2 border-gray-200 hover:border-blue-400',
          textColor: 'text-gray-800',
          url: `https://search.google.com/local/writereview?placeid=${org.google_place_id}`,
        }
      : null,
    org.yelp_url
      ? {
          id: 'yelp' as const,
          name: 'Yelp',
          emoji: '⭐',
          color: 'bg-red-600 hover:bg-red-700',
          textColor: 'text-white',
          url: `${org.yelp_url}?review_dialog=1`,
        }
      : null,
    org.facebook_url
      ? {
          id: 'facebook' as const,
          name: 'Facebook',
          emoji: '👍',
          color: 'bg-blue-600 hover:bg-blue-700',
          textColor: 'text-white',
          url: `${org.facebook_url}/reviews`,
        }
      : null,
  ].filter((platform): platform is PlatformOption => platform !== null)

  // Fallback: show Google search if no platform is configured
  if (platforms.length === 0) {
    platforms.push({
      id: 'google',
      name: 'Google',
      emoji: '🔍',
      color: 'bg-white border-2 border-gray-200 hover:border-blue-400',
      textColor: 'text-gray-800',
      url: `https://www.google.com/search?q=${encodeURIComponent(org.name + ' reviews')}`,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <div className="w-14 h-14 bg-green-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Star className="w-7 h-7 text-white fill-white" />
          </div>
        </div>

        {/* Business name */}
        <h2 className="text-sm font-semibold text-green-700 uppercase tracking-wide mb-2">{org.name}</h2>

        {/* Headline */}
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          How was your experience?
        </h1>
        <p className="text-gray-500 mb-10 leading-relaxed">
          We'd love to hear from you. Your review takes less than 60 seconds and helps others make confident decisions.
        </p>

        {/* Platform selector */}
        <ReviewPlatformSelector requestId={req.id} platforms={platforms} />

        {/* Trust footer */}
        <p className="text-xs text-gray-400 mt-8">
          You're being asked for an honest review. We never offer incentives for positive feedback.
        </p>
      </div>
    </div>
  )
}
