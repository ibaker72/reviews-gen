'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bot, Users, Activity, CheckCircle2, XCircle, Clock, ChevronRight } from 'lucide-react'
import { SocialInteraction, SOCIAL_PLATFORM_LABELS, INTERACTION_TYPE_LABELS } from '@/types'

const PLATFORM_COLORS: Record<string, string> = {
  instagram: 'bg-pink-500',
  twitter: 'bg-sky-500',
  facebook: 'bg-blue-600',
  tiktok: 'bg-gray-900',
  linkedin: 'bg-blue-700',
}

const STATUS_ICON = {
  sent: <CheckCircle2 className="w-4 h-4 text-green-400" />,
  failed: <XCircle className="w-4 h-4 text-red-400" />,
  pending: <Clock className="w-4 h-4 text-yellow-400" />,
  skipped: <Clock className="w-4 h-4 text-gray-400" />,
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function SocialBotsPage() {
  const [interactions, setInteractions] = useState<SocialInteraction[]>([])
  const [stats, setStats] = useState({ sent: 0, failed: 0, pending: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/social-bots/interactions')
      .then(r => r.json())
      .then((data: SocialInteraction[]) => {
        if (!Array.isArray(data)) return
        setInteractions(data)
        setStats({
          sent: data.filter(i => i.status === 'sent').length,
          failed: data.filter(i => i.status === 'failed').length,
          pending: data.filter(i => i.status === 'pending').length,
        })
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Social Bots</h1>
          <p className="text-gray-400 mt-1">AI-powered interactions across your social accounts</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/dashboard/social-bots/personas"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700 text-sm transition-colors"
          >
            <Bot className="w-4 h-4" />
            Manage Personas
          </Link>
          <Link
            href="/dashboard/social-bots/accounts"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-500 text-sm transition-colors"
          >
            <Users className="w-4 h-4" />
            Connect Accounts
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 text-green-400 mb-2">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm font-medium">Replies Sent</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.sent}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 text-yellow-400 mb-2">
            <Clock className="w-4 h-4" />
            <span className="text-sm font-medium">Pending</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.pending}</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-5">
          <div className="flex items-center gap-2 text-red-400 mb-2">
            <XCircle className="w-4 h-4" />
            <span className="text-sm font-medium">Failed</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.failed}</p>
        </div>
      </div>

      {/* Activity feed */}
      <div className="bg-gray-800 rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-700">
          <Activity className="w-4 h-4 text-gray-400" />
          <h2 className="text-sm font-semibold text-white">Recent Activity</h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading...</div>
        ) : interactions.length === 0 ? (
          <div className="p-12 text-center">
            <Bot className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No interactions yet</p>
            <p className="text-gray-600 text-sm mt-1">
              Connect a social account and set up a persona to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-700/50">
            {interactions.map(interaction => (
              <div key={interaction.id} className="px-6 py-4 hover:bg-gray-700/30 transition-colors">
                <div className="flex items-start gap-4">
                  <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold ${PLATFORM_COLORS[interaction.platform] ?? 'bg-gray-600'}`}>
                    {SOCIAL_PLATFORM_LABELS[interaction.platform]?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-white">{interaction.author_handle}</span>
                      <span className="text-xs text-gray-500">{INTERACTION_TYPE_LABELS[interaction.interaction_type]}</span>
                      <span className="text-xs text-gray-600">·</span>
                      <span className="text-xs text-gray-500">{timeAgo(interaction.created_at)}</span>
                    </div>
                    <p className="text-sm text-gray-400 truncate">{interaction.original_content}</p>
                    {interaction.bot_response && (
                      <p className="text-sm text-gray-300 mt-1 truncate">
                        <span className="text-green-400 text-xs mr-1">Bot:</span>
                        {interaction.bot_response}
                      </p>
                    )}
                    {interaction.error_message && (
                      <p className="text-xs text-red-400 mt-1">{interaction.error_message}</p>
                    )}
                  </div>
                  <div className="flex-shrink-0">{STATUS_ICON[interaction.status]}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
