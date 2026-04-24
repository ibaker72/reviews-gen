'use client'

import { useState } from 'react'
import { Send, Loader2, CheckCircle } from 'lucide-react'
import { RequestChannel } from '@/types'

interface ReviewRequestFormProps {
  orgId: string
}

export function ReviewRequestForm({ orgId }: ReviewRequestFormProps) {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [channel, setChannel] = useState<RequestChannel>('sms')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')

    try {
      const res = await fetch('/api/review-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgId, name, contact, channel }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to send')
      }

      setStatus('success')
      setName('')
      setContact('')
      setTimeout(() => setStatus('idle'), 3000)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong')
      setStatus('error')
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-semibold text-gray-900 mb-1">Send Review Request</h2>
      <p className="text-sm text-gray-500 mb-5">Enter customer info and we'll send a personalized request instantly.</p>

      {status === 'success' && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm mb-4">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          Request sent successfully!
        </div>
      )}

      {status === 'error' && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setChannel('sms')}
            className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
              channel === 'sms'
                ? 'bg-green-600 text-white border-green-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
            }`}
          >
            SMS
          </button>
          <button
            type="button"
            onClick={() => setChannel('email')}
            className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
              channel === 'email'
                ? 'bg-green-600 text-white border-green-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
            }`}
          >
            Email
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Customer name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Smith"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {channel === 'sms' ? 'Phone number' : 'Email address'}
          </label>
          <input
            type={channel === 'sms' ? 'tel' : 'email'}
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder={channel === 'sms' ? '+1 (555) 000-0000' : 'john@email.com'}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-green-700 transition-colors disabled:opacity-50"
        >
          {status === 'loading' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {status === 'loading' ? 'Sending…' : 'Send request'}
        </button>
      </form>
    </div>
  )
}
