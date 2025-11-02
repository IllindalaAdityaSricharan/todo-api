'use client'

import { useState, useEffect, ChangeEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Document {
  id: string
  title: string
  fileType: string
  fileSize: number
  status: string
  summary: string | null
  createdAt: string
  processedAt: string | null
}

interface Subscription {
  tier: string
  status: string
}

export default function DashboardPage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [uploading, setUploading] = useState(false)
  const [processing, setProcessing] = useState<string | null>(null)
  const [error, setError] = useState('')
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

    fetchDocuments(token)
    fetchSubscription(token)
  }, [])

  const fetchDocuments = async (token: string) => {
    try {
      const response = await fetch('/api/documents', {
        headers: { 'Authorization': `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setDocuments(data.documents)
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err)
    }
  }

  const fetchSubscription = async (token: string) => {
    try {
      const response = await fetch('/api/subscriptions', {
        headers: { 'Authorization': `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setSubscription(data.subscription)
      }
    } catch (err) {
      console.error('Failed to fetch subscription:', err)
    }
  }

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')
    setUploading(true)

    try {
      const token = localStorage.getItem('token')
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      // Refresh documents list
      if (token) {
        await fetchDocuments(token)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleSummarize = async (documentId: string) => {
    setProcessing(documentId)
    setError('')

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/documents/${documentId}/summarize`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Summarization failed')
      }

      // Refresh documents list
      if (token) {
        await fetchDocuments(token)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Summarization failed')
    } finally {
      setProcessing(null)
    }
  }

  const handleDelete = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return

    try {
      const token = localStorage.getItem('token')
      await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      })

      // Refresh documents list
      if (token) {
        await fetchDocuments(token)
      }
    } catch (err) {
      setError('Failed to delete document')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getTierBadgeColor = (tier: string) => {
    switch (tier) {
      case 'pro': return 'bg-blue-600'
      case 'enterprise': return 'bg-purple-600'
      default: return 'bg-gray-500'
    }
  }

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
              {subscription && (
                <span className={`px-3 py-1 text-xs font-semibold text-white rounded-full ${getTierBadgeColor(subscription.tier)}`}>
                  {subscription.tier.toUpperCase()}
                </span>
              )}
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Your Documents</h1>

          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <label className="block">
              <span className="sr-only">Choose file</span>
              <input
                type="file"
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx,.txt"
                disabled={uploading}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-blue-50 file:text-blue-700
                  hover:file:bg-blue-100
                  disabled:opacity-50"
              />
            </label>
            <p className="mt-2 text-sm text-gray-600">
              Supported formats: PDF, DOC, DOCX, TXT (max 10MB)
            </p>
            {uploading && (
              <p className="mt-2 text-sm text-blue-600">Uploading and processing document...</p>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
        </div>

        {documents.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No documents</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by uploading a document.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {documents.map((doc) => (
              <div key={doc.id} className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">{doc.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {formatFileSize(doc.fileSize)} • {new Date(doc.createdAt).toLocaleDateString()}
                    </p>

                    <div className="mt-2">
                      <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                        doc.status === 'completed' ? 'bg-green-100 text-green-800' :
                        doc.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                        doc.status === 'failed' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {doc.status.toUpperCase()}
                      </span>
                    </div>

                    {doc.summary && (
                      <div className="mt-4 p-4 bg-blue-50 rounded-md">
                        <h4 className="font-semibold text-gray-900 mb-2">Summary:</h4>
                        <p className="text-gray-700 whitespace-pre-wrap">{doc.summary}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    {!doc.summary && doc.status !== 'processing' && (
                      <button
                        onClick={() => handleSummarize(doc.id)}
                        disabled={processing === doc.id}
                        className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
                      >
                        {processing === doc.id ? 'Summarizing...' : 'Summarize'}
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="px-4 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
