import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ReviewRequestForm } from '@/components/dashboard/ReviewRequestForm'
import { format } from 'date-fns'
import { ReviewRequest, RequestStatus } from '@/types'

const STATUS_STYLES: Record<RequestStatus, string> = {
  sent: 'bg-blue-100 text-blue-700',
  clicked: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
}

export default async function RequestsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('org_members')
    .select('org_id')
    .eq('user_id', user.id)
    .single()

  if (!member) redirect('/dashboard')

  const { data: requests } = await supabase
    .from('review_requests')
    .select('*, customers(name)')
    .eq('org_id', member.org_id)
    .order('sent_at', { ascending: false })
    .limit(200)

  const rows = (requests ?? []) as (ReviewRequest & { customers: { name: string } | null })[]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Review Requests</h1>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1">
          <ReviewRequestForm orgId={member.org_id} />
        </div>

        <div className="col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">All requests</h2>
            <span className="text-sm text-gray-400">{rows.length} total</span>
          </div>

          {rows.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              No requests sent yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Channel</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Platform</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Sent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {rows.map((req) => (
                    <tr key={req.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm font-medium text-gray-900">
                        {req.customers?.name ?? 'Unknown'}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-500 capitalize">{req.channel}</td>
                      <td className="px-6 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLES[req.status]}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-500 capitalize">
                        {req.platform_clicked ?? '—'}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-400">
                        {format(new Date(req.sent_at), 'MMM d, h:mm a')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
