import Link from 'next/link'
import { Star, MessageSquare, TrendingUp, Zap, CheckCircle, ArrowRight } from 'lucide-react'

const VERTICALS = [
  {
    icon: '🚗',
    name: 'Auto Dealerships',
    pain: 'Buyers research online before setting foot on your lot.',
    solution: 'Auto-send a review request the moment a deal closes. Google stars appear in search results — right when buyers are looking.',
    stat: '94% of car buyers read reviews before visiting a dealer.',
  },
  {
    icon: '❄️',
    name: 'HVAC Companies',
    pain: 'Customers let strangers into their homes — trust is everything.',
    solution: "Send a personalized request immediately after a service call while the technician's great work is still fresh.",
    stat: 'HVAC leads from Google reviews convert 3x higher than ads.',
  },
  {
    icon: '📦',
    name: 'Moving Companies',
    pain: 'Moving is stressful. Happy customers forget to review.',
    solution: 'A single SMS right after the job triggers your happiest customers to share their relief and gratitude.',
    stat: '87% of consumers read reviews for local moving companies.',
  },
  {
    icon: '🛡️',
    name: 'Insurance Agencies',
    pain: 'Agents win or lose clients based on trust and responsiveness.',
    solution: 'Prompt clients to highlight your speed and personal service — exactly what future clients search for.',
    stat: 'Agencies with 50+ reviews get 2x more quote requests.',
  },
]

const STEPS = [
  {
    number: '1',
    title: 'Enter customer info',
    description: 'Add a name and phone or email. Takes 10 seconds.',
  },
  {
    number: '2',
    title: 'We send the perfect message',
    description: 'A personalized SMS or email goes out automatically — written for your specific industry.',
  },
  {
    number: '3',
    title: 'Customer leaves a review',
    description: 'One tap takes them directly to Google, Yelp, or Facebook. No searching required.',
  },
]

const PLANS = [
  {
    name: 'Starter',
    price: 49,
    description: 'Perfect for single-location businesses getting started.',
    features: ['100 SMS/month', '1 location', 'Google + Yelp + Facebook', 'SMS & email requests', 'Review dashboard', 'Real-time notifications'],
    cta: 'Start free trial',
    highlighted: false,
  },
  {
    name: 'Growth',
    price: 99,
    description: 'For growing businesses that want a competitive edge.',
    features: ['500 SMS/month', 'Up to 3 locations', 'Everything in Starter', 'AI-powered reply suggestions', 'Review velocity leaderboard', 'Priority support'],
    cta: 'Start free trial',
    highlighted: true,
  },
  {
    name: 'Agency',
    price: 249,
    description: 'Manage unlimited clients under one roof.',
    features: ['Unlimited SMS', 'Unlimited locations', 'Everything in Growth', 'White-label dashboard', 'Client reporting', 'Dedicated account manager'],
    cta: 'Talk to sales',
    highlighted: false,
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <Star className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg">ReviewGen</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-600">
            <a href="#how-it-works" className="hover:text-gray-900 transition-colors">How it works</a>
            <a href="#industries" className="hover:text-gray-900 transition-colors">Industries</a>
            <a href="#pricing" className="hover:text-gray-900 transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              Sign in
            </Link>
            <Link
              href="/signup"
              className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
            >
              Start free trial
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-20 pb-24 text-center bg-gradient-to-b from-green-50 to-white">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            Built for auto dealers, HVAC, movers &amp; insurance agencies
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
            Turn every customer into<br />
            <span className="text-green-600">a 5-star review</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            One SMS or email. One tap to Google. ReviewGen automates the entire review request flow so your happiest customers become your best salespeople.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="bg-green-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              Start your free 14-day trial
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#how-it-works"
              className="border border-gray-200 text-gray-700 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
            >
              See how it works
            </a>
          </div>
          <p className="text-sm text-gray-500 mt-4">No credit card required. Setup takes 5 minutes.</p>
        </div>

        {/* Social proof stars */}
        <div className="mt-16 max-w-2xl mx-auto grid grid-cols-3 gap-8 text-center">
          {[
            { value: '2.4M+', label: 'Reviews generated' },
            { value: '8,300+', label: 'Business locations' },
            { value: '4.1x', label: 'Avg. review increase' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-6 py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Up and running in 60 seconds</h2>
          <p className="text-center text-gray-600 mb-16 max-w-xl mx-auto">No complicated setup. No API integrations. Just enter a customer and hit send.</p>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((step) => (
              <div key={step.number} className="text-center">
                <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {step.number}
                </div>
                <h3 className="font-semibold text-gray-900 text-lg mb-2">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className="px-6 py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Built for your industry</h2>
          <p className="text-center text-gray-600 mb-16 max-w-xl mx-auto">Generic review tools send generic messages. ReviewGen knows your business.</p>
          <div className="grid md:grid-cols-2 gap-6">
            {VERTICALS.map((v) => (
              <div key={v.name} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="text-3xl">{v.icon}</div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg mb-1">{v.name}</h3>
                    <p className="text-gray-500 text-sm mb-3 italic">{v.pain}</p>
                    <p className="text-gray-700 text-sm leading-relaxed mb-3">{v.solution}</p>
                    <div className="flex items-center gap-2 text-green-700 text-xs font-medium">
                      <TrendingUp className="w-3.5 h-3.5" />
                      {v.stat}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Replies feature callout */}
      <section className="px-6 py-20 bg-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <MessageSquare className="w-4 h-4" />
              New: AI Reply Suggestions
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Reply to every review in seconds
            </h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              Responding to reviews builds trust and boosts local SEO. But who has time? ReviewGen's AI reads each review and writes a professional, specific reply — ready for you to approve and post with one click.
            </p>
            <ul className="space-y-3">
              {[
                'Tone-matched to positive, neutral, and negative reviews',
                'Industry-specific language (HVAC, dealership, moving, insurance)',
                'Never robotic or templated-sounding',
                'Available on Growth and Agency plans',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-gray-700 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
            <div className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-3">Google Review</div>
            <div className="flex gap-1 mb-2">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="text-gray-700 text-sm mb-6 italic">
              "Best dealership experience I've had in 20 years. Mike was transparent about pricing and didn't push us into anything. We drove 45 minutes specifically for this dealership and it was worth every mile."
            </p>
            <div className="bg-white rounded-xl p-4 border border-green-200">
              <div className="text-xs text-green-600 font-medium mb-2">✨ AI Reply Suggestion</div>
              <p className="text-gray-700 text-sm leading-relaxed">
                "Thank you so much for making the drive to see us — that genuinely means the world to our team! Mike is exactly the kind of consultant we're proud to have, and I'll make sure to share your kind words with him. We look forward to earning your trust again for years to come. See you next time!"
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-6 py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Simple, transparent pricing</h2>
          <p className="text-center text-gray-600 mb-16">A single lead covers your subscription. Start free, cancel anytime.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-8 border ${
                  plan.highlighted
                    ? 'bg-green-600 text-white border-green-600 shadow-xl scale-105'
                    : 'bg-white border-gray-200'
                }`}
              >
                {plan.highlighted && (
                  <div className="text-xs font-bold uppercase tracking-widest text-green-200 mb-2">Most popular</div>
                )}
                <h3 className={`text-xl font-bold mb-1 ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className={`text-4xl font-bold ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>
                    ${plan.price}
                  </span>
                  <span className={plan.highlighted ? 'text-green-200' : 'text-gray-500'}>/mo</span>
                </div>
                <p className={`text-sm mb-6 ${plan.highlighted ? 'text-green-100' : 'text-gray-600'}`}>
                  {plan.description}
                </p>
                <Link
                  href="/signup"
                  className={`block text-center py-3 rounded-xl font-semibold text-sm mb-8 transition-colors ${
                    plan.highlighted
                      ? 'bg-white text-green-600 hover:bg-green-50'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {plan.cta}
                </Link>
                <ul className="space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-green-200' : 'text-green-600'}`} />
                      <span className={plan.highlighted ? 'text-green-50' : 'text-gray-700'}>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 bg-green-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to fill your Google listing with 5-star reviews?</h2>
          <p className="text-green-100 mb-8 text-lg">Join 8,300+ business locations already using ReviewGen. No credit card required.</p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 bg-white text-green-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-green-50 transition-colors"
          >
            Start your free trial
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-12 bg-gray-900 text-gray-400">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-green-600 rounded flex items-center justify-center">
                <Star className="w-3 h-3 text-white fill-white" />
              </div>
              <span className="text-white font-bold">ReviewGen</span>
            </div>
            <p className="text-sm">Turn every customer into a 5-star review.</p>
          </div>
          <div className="flex gap-8 text-sm">
            <Link href="/login" className="hover:text-white transition-colors">Login</Link>
            <Link href="/signup" className="hover:text-white transition-colors">Sign up</Link>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-8 border-t border-gray-800 text-xs text-gray-600">
          © {new Date().getFullYear()} ReviewGen. All rights reserved. ReviewGen is a review request tool. We do not generate fake reviews.
        </div>
      </footer>
    </div>
  )
}
