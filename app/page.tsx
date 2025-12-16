'use client'

import { useState } from 'react'
import { Users, FileText, CheckCircle, AlertCircle, Bot } from 'lucide-react'

interface DealerInfo {
  companyName: string
  contactName: string
  email: string
  phone: string
  address: string
  businessType: string
  taxId: string
}

interface OnboardingStatus {
  stage: string
  progress: number
  messages: string[]
  completed: boolean
  agentWorking: string | null
}

export default function Home() {
  const [dealerInfo, setDealerInfo] = useState<DealerInfo>({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    businessType: '',
    taxId: ''
  })

  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setDealerInfo({
      ...dealerInfo,
      [e.target.name]: e.target.value
    })
  }

  const startOnboarding = async () => {
    setIsSubmitting(true)
    setOnboardingStatus({
      stage: 'Initializing',
      progress: 0,
      messages: ['Starting onboarding process...'],
      completed: false,
      agentWorking: null
    })

    try {
      const response = await fetch('/api/onboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dealerInfo),
      })

      if (!response.ok) {
        throw new Error('Onboarding failed')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          const lines = chunk.split('\n')

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6))
                setOnboardingStatus(data)
              } catch (e) {
                console.error('Failed to parse SSE data:', e)
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error:', error)
      setOnboardingStatus({
        stage: 'Error',
        progress: 0,
        messages: ['An error occurred during onboarding. Please try again.'],
        completed: false,
        agentWorking: null
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Dealer Onboarding System
          </h1>
          <p className="text-xl text-gray-600">
            AI-Powered Onboarding Agents to streamline your dealer registration
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Registration Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center mb-6">
              <Users className="w-8 h-8 text-indigo-600 mr-3" />
              <h2 className="text-2xl font-bold text-gray-900">Dealer Information</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  name="companyName"
                  value={dealerInfo.companyName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter company name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Name
                </label>
                <input
                  type="text"
                  name="contactName"
                  value={dealerInfo.contactName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter contact name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={dealerInfo.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="dealer@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={dealerInfo.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="+1 (555) 000-0000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={dealerInfo.address}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="123 Main St, City, State, ZIP"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Type
                </label>
                <select
                  name="businessType"
                  value={dealerInfo.businessType}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Select business type</option>
                  <option value="retail">Retail Dealer</option>
                  <option value="wholesale">Wholesale Distributor</option>
                  <option value="franchise">Franchise</option>
                  <option value="independent">Independent Dealer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tax ID / EIN
                </label>
                <input
                  type="text"
                  name="taxId"
                  value={dealerInfo.taxId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="XX-XXXXXXX"
                />
              </div>

              <button
                onClick={startOnboarding}
                disabled={isSubmitting || !dealerInfo.companyName || !dealerInfo.email}
                className="w-full mt-6 bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? 'Processing...' : 'Start Onboarding'}
              </button>
            </div>
          </div>

          {/* Status Panel */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center mb-6">
              <Bot className="w-8 h-8 text-indigo-600 mr-3" />
              <h2 className="text-2xl font-bold text-gray-900">Onboarding Progress</h2>
            </div>

            {!onboardingStatus ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  Fill out the form and click "Start Onboarding" to begin
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      {onboardingStatus.stage}
                    </span>
                    <span className="text-sm font-medium text-gray-700">
                      {onboardingStatus.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-indigo-600 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${onboardingStatus.progress}%` }}
                    />
                  </div>
                </div>

                {/* Current Agent */}
                {onboardingStatus.agentWorking && (
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <Bot className="w-5 h-5 text-indigo-600 mr-2 animate-pulse" />
                      <span className="text-sm font-medium text-indigo-900">
                        {onboardingStatus.agentWorking} is working...
                      </span>
                    </div>
                  </div>
                )}

                {/* Messages Log */}
                <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Activity Log</h3>
                  <div className="space-y-2">
                    {onboardingStatus.messages.map((message, index) => (
                      <div key={index} className="flex items-start">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{message}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Completion Status */}
                {onboardingStatus.completed && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
                      <div>
                        <h3 className="text-lg font-semibold text-green-900">
                          Onboarding Complete!
                        </h3>
                        <p className="text-sm text-green-700">
                          Dealer has been successfully onboarded to the system.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Agent Team Info */}
        <div className="mt-12 bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Our AI Onboarding Team</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Verification Agent</h3>
              <p className="text-sm text-gray-600">Validates dealer information and credentials</p>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Documentation Agent</h3>
              <p className="text-sm text-gray-600">Processes and manages required documents</p>
            </div>

            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Compliance Agent</h3>
              <p className="text-sm text-gray-600">Ensures regulatory compliance and approvals</p>
            </div>

            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Bot className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Setup Agent</h3>
              <p className="text-sm text-gray-600">Configures accounts and system access</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
