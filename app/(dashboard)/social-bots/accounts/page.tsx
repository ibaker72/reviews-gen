'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { SocialAccount, SocialPlatform, SOCIAL_PLATFORM_LABELS } from '@/types'
import { CheckCircle2, AlertCircle, Link2, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'

const PLATFORMS: SocialPlatform[] = ['instagram', 'twitter', 'facebook', 'tiktok', 'linkedin']

const PLATFORM_COLORS: Record<SocialPlatform, string> = {
  instagram: 'from-purple-500 to-pink-500',
  twitter: 'from-sky-400 to-sky-600',
  facebook: 'from-blue-500 to-blue-700',
  tiktok: 'from-gray-800 to-gray-950',
  linkedin: 'from-blue-600 to-blue-800',
}

const PLATFORM_ICONS: Record<SocialPlatform, string> = {
  instagram: 'IG',
  twitter: 'X',
  facebook: 'FB',
  tiktok: 'TT',
  linkedin: 'LI',
}

interface BotToggleProps {
  label: string
  checked: boolean
  onChange: (val: boolean) => void
}

function BotToggle({ label, checked, onChange }: BotToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between w-full py-1.5"
    >
      <span className="text-sm text-gray-400">{label}</span>
      {checked
        ? <ToggleRight className="w-5 h-5 text-green-400" />
        : <ToggleLeft className="w-5 h-5 text-gray-600" />}
    </button>
  )
}

export default function AccountsPage() {
  const searchParams = useSearchParams()
  const [accounts, setAccounts] = useState<SocialAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  async function load() {
    const res = await fetch('/api/social-bots/accounts')
    const data = await res.json()
    if (Array.isArray(data)) setAccounts(data)
    setLoading(false)
  }

  useEffect(() => {
    load()
    if (searchParams.get('connected') === '1') {
      setToast({ type: 'success', message: 'Account connected successfully!' })
      setTimeout(() => setToast(null), 4000)
    }
    if (searchParams.get('error')) {
      setToast({ type: 'error', message: 'Failed to connect account. Please try again.' })
      setTimeout(() => setToast(null), 4000)
    }
  }, [searchParams])

  const connectedPlatforms = new Set(accounts.map(a => a.platform))

  async function updateAccount(id: string, updates: Partial<SocialAccount>) {
    const res = await fetch('/api/social-bots/accounts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    })
    if (res.ok) await load()
  }

  async function removeAccount(id: string) {
    setDeletingId(id)
    await fetch(`/api/social-bots/accounts?id=${id}`, { method: 'DELETE' })
    setDeletingId(null)
    await load()
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium shadow-lg z-50 ${
          toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {toast.type === 'success'
            ? <CheckCircle2 className="w-4 h-4" />
            : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Connected Accounts</h1>
        <p className="text-gray-400 mt-1">Connect your social media accounts and configure bot behavior</p>
      </div>

      {/* Connect new accounts */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Connect an Account</h2>
        <div className="grid grid-cols-5 gap-3">
          {PLATFORMS.map(platform => {
            const isConnected = connectedPlatforms.has(platform)
            return (
              <a
                key={platform}
                href={isConnected ? undefined : `/api/social-bots/oauth/${platform}`}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-xl transition-all ${
                  isConnected
                    ? 'bg-gray-800 cursor-default opacity-60'
                    : 'bg-gray-800 hover:bg-gray-700 cursor-pointer hover:scale-105'
                }`}
              >
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${PLATFORM_COLORS[platform]} flex items-center justify-center text-white text-xs font-bold`}>
                  {PLATFORM_ICONS[platform]}
                </div>
                <span className="text-xs text-gray-400">{SOCIAL_PLATFORM_LABELS[platform]}</span>
                {isConnected && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                  </div>
                )}
                {!isConnected && (
                  <Link2 className="w-3 h-3 text-gray-600" />
                )}
              </a>
            )
          })}
        </div>
      </div>

      {/* Connected accounts list */}
      {loading ? (
        <div className="text-center text-gray-500 py-12">Loading...</div>
      ) : accounts.length === 0 ? (
        <div className="text-center py-12 bg-gray-800 rounded-xl">
          <Link2 className="w-10 h-10 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">No accounts connected yet</p>
          <p className="text-gray-600 text-sm mt-1">Click a platform above to connect your first account.</p>
        </div>
      ) : (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Manage Connected Accounts</h2>
          <div className="space-y-4">
            {accounts.map(account => (
              <div key={account.id} className="bg-gray-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${PLATFORM_COLORS[account.platform as SocialPlatform]} flex items-center justify-center text-white text-xs font-bold`}>
                      {PLATFORM_ICONS[account.platform as SocialPlatform]}
                    </div>
                    <div>
                      <p className="font-medium text-white">{account.handle}</p>
                      <p className="text-xs text-gray-500">{SOCIAL_PLATFORM_LABELS[account.platform as SocialPlatform]}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateAccount(account.id, { is_active: !account.is_active })}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        account.is_active
                          ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
                          : 'bg-gray-700 text-gray-500 hover:bg-gray-600'
                      }`}
                    >
                      {account.is_active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      onClick={() => removeAccount(account.id)}
                      disabled={deletingId === account.id}
                      className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-700 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="border-t border-gray-700 pt-4 space-y-0.5">
                  <p className="text-xs font-medium text-gray-500 mb-2">Bot Settings</p>
                  <BotToggle
                    label="Reply to comments"
                    checked={account.reply_to_comments}
                    onChange={val => updateAccount(account.id, { reply_to_comments: val })}
                  />
                  <BotToggle
                    label="Reply to mentions & tags"
                    checked={account.reply_to_mentions}
                    onChange={val => updateAccount(account.id, { reply_to_mentions: val })}
                  />
                  <BotToggle
                    label="Comment on others' posts"
                    checked={account.comment_on_others}
                    onChange={val => updateAccount(account.id, { comment_on_others: val })}
                  />
                  <BotToggle
                    label="Reply to DMs"
                    checked={account.reply_to_dms}
                    onChange={val => updateAccount(account.id, { reply_to_dms: val })}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
