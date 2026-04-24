'use client'

import { useState } from 'react'
import { Sparkles, Loader2, Copy, CheckCheck } from 'lucide-react'
import { ReviewPlatform } from '@/types'

export default function AIRepliesPage() {
  const [reviewText, setReviewText] = useState('')
  const [rating, setRating] = useState(5)
  const [platform, setPlatform] = useState<ReviewPlatform>('google')
  const [reply, setReply] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  async function generateReply() {
    if (!reviewText.trim()) return
    setLoading(true)
    setError('')
    setReply('')

    try {
      const res = await fetch('/api/ai-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewText, rating, platform }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to generate')
      setReply(data.reply)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  async function copyReply() {
    await navigator.clipboard.writeText(reply)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <h1 className="text-2xl font-bold text-gray-900">AI Reply Generator</h1>
        </div>
        <p className="text-gray-500 text-sm">Paste a review and get a professional, personalized response in seconds.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as ReviewPlatform)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
            >
              <option value="google">Google</option>
              <option value="yelp">Yelp</option>
              <option value="facebook">Facebook</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Star rating</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>{r} star{r !== 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Review text</label>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            rows={4}
            placeholder="Paste the customer review here…"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <button
          onClick={generateReply}
          disabled={loading || !reviewText.trim()}
          className="flex items-center gap-2 bg-purple-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-purple-700 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? 'Generating…' : 'Generate reply'}
        </button>
      </div>

      {reply && (
        <div className="bg-purple-50 rounded-xl border border-purple-200 p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-purple-700">Generated reply</span>
            <button
              onClick={copyReply}
              className="flex items-center gap-1.5 text-xs text-purple-600 hover:text-purple-800 font-medium"
            >
              {copied ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-gray-800 text-sm leading-relaxed">{reply}</p>
        </div>
      )}
    </div>
  )
}
