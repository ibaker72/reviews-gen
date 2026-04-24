import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { INDUSTRY_LABELS, Industry } from '@/types'

export default async function SettingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('org_members')
    .select('org_id, organizations(*)')
    .eq('user_id', user.id)
    .single()

  if (!member) redirect('/dashboard')

  const org = member.organizations as unknown as {
    id: string; name: string; industry: Industry;
    google_place_id: string | null; yelp_url: string | null; facebook_url: string | null;
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Settings</h1>

      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        <div className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Business information</h2>
          <dl className="space-y-3">
            <div className="flex justify-between">
              <dt className="text-sm text-gray-500">Business name</dt>
              <dd className="text-sm font-medium text-gray-900">{org.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm text-gray-500">Industry</dt>
              <dd className="text-sm font-medium text-gray-900">{INDUSTRY_LABELS[org.industry]}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm text-gray-500">Account email</dt>
              <dd className="text-sm font-medium text-gray-900">{user.email}</dd>
            </div>
          </dl>
        </div>

        <div className="p-6">
          <h2 className="font-semibold text-gray-900 mb-1">Review platform links</h2>
          <p className="text-sm text-gray-500 mb-4">
            Customers will be sent to these links when they tap a review platform button.
          </p>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Google Place ID</label>
              <input
                type="text"
                defaultValue={org.google_place_id ?? ''}
                placeholder="ChIJ..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <p className="text-xs text-gray-400 mt-1">
                Find yours at{' '}
                <a href="https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder" className="underline" target="_blank" rel="noopener noreferrer">
                  Google Place ID Finder
                </a>
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Yelp business URL</label>
              <input
                type="url"
                defaultValue={org.yelp_url ?? ''}
                placeholder="https://www.yelp.com/biz/your-business"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Facebook page URL</label>
              <input
                type="url"
                defaultValue={org.facebook_url ?? ''}
                placeholder="https://www.facebook.com/your-page"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
          <button className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors">
            Save changes
          </button>
        </div>
      </div>
    </div>
  )
}
