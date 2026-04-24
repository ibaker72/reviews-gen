import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { ReviewRequestForm } from '@/components/dashboard/ReviewRequestForm'
import { Send, MousePointerClick, CheckCircle, CreditCard } from 'lucide-react'
import { format } from 'date-fns'
import { ReviewRequest, RequestStatus } from '@/types'

const STATUS_STYLES: Record<RequestStatus, string> = {
  sent: 'bg-blue-100 text-blue-700',
  clicked: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
}

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Get the user's org
  const { data: member } = await supabase
    .from('org_members')
    .select('org_id, organizations(*)')
    .eq('user_id', user.id)
    .single()

  if (!member) {
    return (
      <div className="p-8">
        <p className="text-gray-500">Setting up your account… Please refresh in a moment.</p>
      </div>
    )
  }

  const org = member.organizations as unknown as { id: string; name: string; sms_credits: number; plan: string }
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const [{ count: totalSent }, { data: recentRequests }] = await Promise.all([
    supabase
      .from('review_requests')
      .select('*', { count: 'exact', head: true })
      .eq('org_id', org.id)
      .gte('sent_at', thirtyDaysAgo),
    supabase
      .from('review_requests')
      .select('*, customers(name)')
      .eq('org_id', org.id)
      .order('sent_at', { ascending: false })
      .limit(10),
  ])

  const requests = (recentRequests ?? []) as (ReviewRequest & { customers: { name: string } | null })[]
  const clickedCount = requests.filter(r => r.status === 'clicked' || r.status === 'completed').length
  const completedCount = requests.filter(r => r.status === 'completed').length
  const clickRate = totalSent ? Math.round((clickedCount / (totalSent ?? 1)) * 100) : 0

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back 👋</h1>
        <p className="text-gray-500 text-sm mt-1">{org.name} · {org.plan} plan</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatsCard
          label="Requests sent (30d)"
          value={totalSent ?? 0}
          icon={Send}
          trend="Last 30 days"
        />
        <StatsCard
          label="Click rate"
          value={`${clickRate}%`}
          icon={MousePointerClick}
          trend="Of sent requests"
        />
        <StatsCard
          label="Reviews completed"
          value={completedCount}
          icon={CheckCircle}
          trend="Confirmed completions"
          trendUp={completedCount > 0}
        />
        <StatsCard
          label="SMS credits left"
          value={org.sms_credits}
          icon={CreditCard}
          trend={org.sms_credits < 20 ? 'Running low!' : 'Remaining this month'}
          trendUp={org.sms_credits > 20}
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1">
          <ReviewRequestForm orgId={org.id} />
        </div>

        <div className="col-span-2 bg-white rounded-xl border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent requests</h2>
          </div>
          {requests.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <Send className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No requests yet. Send your first one!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {requests.map((req) => (
                <div key={req.id} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {req.customers?.name ?? 'Unknown customer'}
                    </p>
                    <p className="text-xs text-gray-400 capitalize">
                      {req.channel} · {format(new Date(req.sent_at), 'MMM d, h:mm a')}
                    </p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLES[req.status]}`}>
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
