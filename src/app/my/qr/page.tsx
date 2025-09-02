'use client'
import { useState, useEffect } from 'react'
import { getSupabaseClient } from '@/lib/supabaseClient'
import QRCode from 'qrcode'
import Link from 'next/link'

interface Visitor {
  id: string
  full_name: string
  passport_number: string
  email: string
  status: string
  qr_code: string
  travel_date: string
  purpose: string
  created_at: string
}

export default function MyQRPage() {
  const [email, setEmail] = useState('')
  const [visitor, setVisitor] = useState<Visitor | null>(null)
  const [qrImage, setQrImage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function searchByEmail() {
    if (!email.trim()) return

    setLoading(true)
    setError('')

    try {
      const supabase = getSupabaseClient()
      const { data, error: fetchError } = await supabase
        .from('visitors')
        .select('*')
        .eq('email', email.trim())
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (fetchError || !data) {
        throw new Error('No registration found for this email')
      }

      setVisitor(data as Visitor)

      // Generate QR image
      if (data.qr_code) {
        const qrDataUrl = await QRCode.toDataURL(data.qr_code, {
          width: 256,
          margin: 2,
          color: {
            dark: '#1f2937',
            light: '#ffffff'
          }
        })
        setQrImage(qrDataUrl)
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch registration')
    } finally {
      setLoading(false)
    }
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'registered': return 'bg-blue-100 text-blue-800'
      case 'cleared': return 'bg-emerald-100 text-emerald-800'
      case 'flagged': return 'bg-red-100 text-red-800'
      default: return 'bg-zinc-100 text-zinc-800'
    }
  }

  return (
    <main className="min-h-dvh p-4 md:p-8 bg-zinc-50">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white border rounded-xl p-6">
          <h1 className="text-2xl font-semibold mb-4">My QR Code</h1>
          <p className="text-zinc-600 mb-4">Enter your email to view your registration QR code and status.</p>

          <div className="flex gap-3">
            <input
              type="email"
              placeholder="Enter your email address"
              className="flex-1 border rounded-md px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchByEmail()}
            />
            <button
              onClick={searchByEmail}
              disabled={loading || !email.trim()}
              className="rounded-md bg-zinc-900 text-white px-4 py-2 hover:bg-zinc-800 disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Find'}
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </div>

        {visitor && (
          <div className="bg-white border rounded-xl p-6 space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-2">Registration Found</h2>
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(visitor.status)}`}>
                {visitor.status.toUpperCase()}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-medium">Visitor Details</h3>
                <div className="space-y-2 text-sm">
                  <div><span className="text-zinc-600">Name:</span> {visitor.full_name}</div>
                  <div><span className="text-zinc-600">Passport:</span> {visitor.passport_number}</div>
                  <div><span className="text-zinc-600">Email:</span> {visitor.email}</div>
                  <div><span className="text-zinc-600">Travel Date:</span> {new Date(visitor.travel_date).toLocaleDateString()}</div>
                  <div><span className="text-zinc-600">Purpose:</span> {visitor.purpose}</div>
                  <div><span className="text-zinc-600">Registered:</span> {new Date(visitor.created_at).toLocaleDateString()}</div>
                </div>
              </div>

              <div className="text-center">
                <h3 className="font-medium mb-3">Your QR Code</h3>
                {qrImage ? (
                  <div className="bg-zinc-50 rounded-lg p-4 inline-block">
                    <img src={qrImage} alt="Your QR Code" className="mx-auto" />
                    <p className="text-xs text-zinc-500 mt-2">Present this at immigration</p>
                  </div>
                ) : (
                  <div className="bg-zinc-50 rounded-lg p-8 text-zinc-500">
                    No QR code generated
                  </div>
                )}
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-medium mb-2">Status Information</h3>
              {visitor.status === 'registered' && (
                <p className="text-sm text-blue-600">✈️ Your registration is confirmed. Present your QR code at immigration upon arrival.</p>
              )}
              {visitor.status === 'cleared' && (
                <p className="text-sm text-emerald-600">✅ Welcome to Papua New Guinea! Your arrival has been processed.</p>
              )}
              {visitor.status === 'flagged' && (
                <p className="text-sm text-red-600">⚠️ Please contact immigration authorities for assistance.</p>
              )}
            </div>
          </div>
        )}

        <div className="text-center">
          <Link href="/" className="text-zinc-600 hover:text-zinc-900 text-sm">
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  )
}
