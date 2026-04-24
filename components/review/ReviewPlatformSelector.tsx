'use client'

import { ReviewPlatform } from '@/types'

interface Platform {
  id: ReviewPlatform
  name: string
  emoji: string
  color: string
  textColor: string
  url: string
}

interface ReviewPlatformSelectorProps {
  requestId: string
  platforms: Platform[]
}

export function ReviewPlatformSelector({ requestId, platforms }: ReviewPlatformSelectorProps) {
  async function handlePlatformClick(platform: Platform) {
    // Fire-and-forget — track which platform was clicked
    fetch('/api/review-requests/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId, platform: platform.id }),
    }).catch(() => {})

    window.open(platform.url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="space-y-3">
      {platforms.map((platform) => (
        <button
          key={platform.id}
          onClick={() => handlePlatformClick(platform)}
          className={`w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl font-semibold text-lg transition-all duration-150 shadow-sm hover:shadow-md active:scale-[0.98] ${platform.color} ${platform.textColor}`}
        >
          <span className="text-2xl">{platform.emoji}</span>
          Leave a review on {platform.name}
        </button>
      ))}
    </div>
  )
}
