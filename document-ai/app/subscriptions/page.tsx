'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Subscription {
  tier: string
  status: string
  startDate: string
  endDate: string | null
}

export default function SubscriptionsPage() {
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (!token) {
      router.push('/login')
      return
    }

    if (userData) {
      setUser(JSON.parse(userData))
    }

    fetchSubscription(token)
  }, [])

  const fetchSubscription = async (token: string) => {
    try {
      const response = await fetch('/api/subscriptions', {
        headers: { 'Authorization': `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setCurrentSubscription(data.subscription)
      }
    } catch (err) {
      console.error('Failed to fetch subscription:', err)
    }
  }

  const handleUpgrade = async (tier: string) => {
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tier }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Upgrade failed')
      }

      setSuccess(`Successfully upgraded to ${tier} plan!`)
      setCurrentSubscription(data.subscription)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upgrade failed')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  const plans = [
    {
      name: 'Free',
      tier: 'free',
      price: '$0',
      period: '/mo',
      features: [
        '5 documents per month',
        'Standard processing speed',
        'Basic summaries',
        'Email support',
      ],
      buttonText: 'Current Plan',
      buttonClass: 'bg-gray-200 text-gray-800 cursor-not-allowed',
    },
    {
      name: 'Pro',
      tier: 'pro',
      price: '$29',
      period: '/mo',
      popular: true,
      features: [
        '100 documents per month',
        'Priority processing (2x faster)',
        'Detailed summaries with key insights',
        'Advanced document analysis',
        'Priority email support',
        'Export summaries as PDF',
      ],
      buttonText: 'Upgrade to Pro',
      buttonClass: 'bg-blue-600 text-white hover:bg-blue-700',
    },
    {
      name: 'Enterprise',
      tier: 'enterprise',
      price: '$99',
      period: '/mo',
      features: [
        'Unlimited documents',
        'Highest priority (4x faster)',
        'Advanced AI analysis',
        'Custom summary templates',
        'Batch processing',
        'API access',
        '24/7 priority support',
        'Custom integrations',
      ],
      buttonText: 'Upgrade to Enterprise',
      buttonClass: 'bg-purple-600 text-white hover:bg-purple-700',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-8">
              <Link href="/" className="text-2xl font-bold text-blue-600">
                DocAI
              </Link>
              <Link href="/dashboard" className="text-gray-700 hover:text-blue-600">
                Dashboard
              </Link>
              <Link href="/subscriptions" className="text-gray-700 hover:text-blue-600">
                Subscriptions
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-700">{user?.email}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-gray-700 hover:text-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600">
            Unlock higher priority access and advanced features
          </p>
          {currentSubscription && (
            <p className="mt-4 text-lg">
              Current plan:{' '}
              <span className="font-semibold text-blue-600">
                {currentSubscription.tier.toUpperCase()}
              </span>
            </p>
          )}
        </div>

        {error && (
          <div className="max-w-2xl mx-auto mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="max-w-2xl mx-auto mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => {
            const isCurrent = currentSubscription?.tier === plan.tier
            const isDowngrade = currentSubscription &&
              ((currentSubscription.tier === 'enterprise' && plan.tier !== 'enterprise') ||
               (currentSubscription.tier === 'pro' && plan.tier === 'free'))

            return (
              <div
                key={plan.tier}
                className={`relative bg-white rounded-lg shadow-lg overflow-hidden ${
                  plan.popular ? 'ring-2 ring-blue-600' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-blue-600 text-white px-4 py-1 text-sm font-semibold">
                    POPULAR
                  </div>
                )}

                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {plan.name}
                  </h3>
                  <div className="mb-6">
                    <span className="text-5xl font-bold text-gray-900">
                      {plan.price}
                    </span>
                    <span className="text-gray-600">{plan.period}</span>
                  </div>

                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <svg
                          className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleUpgrade(plan.tier)}
                    disabled={isCurrent || loading || isDowngrade}
                    className={`w-full py-3 px-6 rounded-lg font-semibold transition ${
                      isCurrent || isDowngrade
                        ? 'bg-gray-200 text-gray-800 cursor-not-allowed'
                        : plan.buttonClass
                    }`}
                  >
                    {isCurrent
                      ? 'Current Plan'
                      : isDowngrade
                      ? 'Not Available'
                      : loading
                      ? 'Processing...'
                      : plan.buttonText}
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-16 bg-blue-50 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Priority Processing Explained
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Free Tier</h3>
              <p className="text-gray-700">
                Standard processing speed. Documents are processed in the order they are received.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Pro Tier</h3>
              <p className="text-gray-700">
                2x faster processing with higher priority in the queue. Your documents jump ahead of free tier users.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Enterprise Tier</h3>
              <p className="text-gray-700">
                4x faster processing with highest priority. Your documents are processed immediately with dedicated resources.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
