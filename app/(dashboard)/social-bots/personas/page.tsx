'use client'

import { useEffect, useState } from 'react'
import { Bot, Plus, Pencil, Trash2, Check, X } from 'lucide-react'
import { BotPersona, BotTone, BOT_TONE_LABELS } from '@/types'

const TONES: BotTone[] = ['friendly', 'professional', 'casual', 'witty', 'empathetic']

const TONE_DESCRIPTIONS: Record<BotTone, string> = {
  friendly: 'Warm and approachable, like talking to a helpful friend',
  professional: 'Polished and business-appropriate',
  casual: 'Relaxed and informal, uses contractions',
  witty: 'Clever and playful with light humor',
  empathetic: 'Understanding and compassionate',
}

function PersonaForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<BotPersona>
  onSave: (data: Partial<BotPersona>) => Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [tone, setTone] = useState<BotTone>(initial?.tone ?? 'friendly')
  const [instructions, setInstructions] = useState(initial?.instructions ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('Name is required'); return }
    setSaving(true)
    try {
      await onSave({ name: name.trim(), tone, instructions })
    } catch (err) {
      setError(String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-700/50 rounded-xl p-6 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Persona Name</label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Alex, Jordan, Max..."
          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-green-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Tone</label>
        <div className="grid grid-cols-5 gap-2">
          {TONES.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTone(t)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                tone === t
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              {BOT_TONE_LABELS[t]}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">{TONE_DESCRIPTIONS[tone]}</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Custom Instructions <span className="text-gray-500 font-normal">(optional)</span>
        </label>
        <textarea
          value={instructions}
          onChange={e => setInstructions(e.target.value)}
          placeholder="e.g. Always mention our free consultation offer when relevant. Avoid discussing competitor brands. Sign off with the business name."
          rows={4}
          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-green-500 resize-none"
        />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-lg text-sm bg-green-600 text-white hover:bg-green-500 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Saving...' : 'Save Persona'}
        </button>
      </div>
    </form>
  )
}

export default function PersonasPage() {
  const [personas, setPersonas] = useState<BotPersona[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load() {
    const res = await fetch('/api/social-bots/personas')
    const data = await res.json()
    if (Array.isArray(data)) setPersonas(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function create(data: Partial<BotPersona>) {
    const res = await fetch('/api/social-bots/personas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error((await res.json()).error)
    setShowCreate(false)
    await load()
  }

  async function update(id: string, data: Partial<BotPersona>) {
    const res = await fetch('/api/social-bots/personas', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data }),
    })
    if (!res.ok) throw new Error((await res.json()).error)
    setEditingId(null)
    await load()
  }

  async function toggleActive(persona: BotPersona) {
    await fetch('/api/social-bots/personas', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: persona.id, is_active: !persona.is_active }),
    })
    await load()
  }

  async function remove(id: string) {
    setDeletingId(id)
    await fetch(`/api/social-bots/personas?id=${id}`, { method: 'DELETE' })
    setDeletingId(null)
    await load()
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Bot Personas</h1>
          <p className="text-gray-400 mt-1">Define how your bots communicate on social media</p>
        </div>
        {!showCreate && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-500 text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Persona
          </button>
        )}
      </div>

      {showCreate && (
        <div className="mb-6">
          <PersonaForm onSave={create} onCancel={() => setShowCreate(false)} />
        </div>
      )}

      {loading ? (
        <div className="text-center text-gray-500 py-12">Loading...</div>
      ) : personas.length === 0 && !showCreate ? (
        <div className="text-center py-16 bg-gray-800 rounded-xl">
          <Bot className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">No personas yet</p>
          <p className="text-gray-600 text-sm mt-1">Create one to give your bot a personality.</p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-4 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-500 text-sm transition-colors"
          >
            Create Persona
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {personas.map(persona => (
            <div key={persona.id}>
              {editingId === persona.id ? (
                <PersonaForm
                  initial={persona}
                  onSave={data => update(persona.id, data)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="bg-gray-800 rounded-xl p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-600/20 flex items-center justify-center flex-shrink-0">
                        <Bot className="w-5 h-5 text-green-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-white">{persona.name}</h3>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-400">
                            {BOT_TONE_LABELS[persona.tone]}
                          </span>
                          {persona.is_active && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-green-600/20 text-green-400">
                              Active
                            </span>
                          )}
                        </div>
                        {persona.instructions && (
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{persona.instructions}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleActive(persona)}
                        title={persona.is_active ? 'Deactivate' : 'Activate'}
                        className={`p-2 rounded-lg transition-colors ${
                          persona.is_active
                            ? 'text-green-400 hover:bg-gray-700'
                            : 'text-gray-600 hover:text-gray-400 hover:bg-gray-700'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingId(persona.id)}
                        className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-gray-700 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => remove(persona.id)}
                        disabled={deletingId === persona.id}
                        className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-700 transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
