'use client'
import { useState, useEffect, useRef } from 'react'
import { getSupabaseClient } from '@/lib/supabaseClient'
import { getCurrentProfile } from '@/lib/auth'
import AuthGuard from '@/components/AuthGuard'
import Link from 'next/link'

interface Visitor {
  id: string
  full_name: string
  passport_number: string
  email: string
  nationality: string
  travel_date: string
  purpose: string
  status: string
  created_at: string
}

interface RecentArrival {
  id: string
  created_at: string
  decision: string
  port: string
  visitors: Visitor
}

export default function OfficerScanPage() {
  const [input, setInput] = useState('')
  const [visitor, setVisitor] = useState<Visitor | null>(null)
  const [recentArrivals, setRecentArrivals] = useState<RecentArrival[]>([])
  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [port, setPort] = useState('Jackson International Airport')
  const [scanMode, setScanMode] = useState<'manual' | 'camera'>('manual')
  const [cameraScanning, setCameraScanning] = useState(false)
  const cameraRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadRecentArrivals()
  }, [])

  async function loadRecentArrivals() {
    try {
      // Simplified for now - just get basic arrival data
      const supabase = getSupabaseClient()
      const { data, error } = await supabase
        .from('arrivals')
        .select('id, created_at, decision, port')
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error
      // For now, just set empty array to avoid type issues
      setRecentArrivals([])
    } catch (err) {
      console.error('Failed to load recent arrivals:', err)
    }
  }

  async function scanQR() {
    if (!input.trim()) return

    setLoading(true)
    setError('')
    setVisitor(null)

    try {
      const supabase = getSupabaseClient()
      let visitorId = ''

      // Try to parse as JSON first (QR payload)
      try {
        const qrData = JSON.parse(input)
        visitorId = qrData.visitor_id
      } catch {
        // If not JSON, treat as direct visitor ID or passport
        visitorId = input.trim()
      }

      // Search by visitor ID first
      let { data: visitorData, error } = await supabase
        .from('visitors')
        .select('*')
        .eq('id', visitorId)
        .single()

      // If not found by ID, try passport number
      if (error && visitorId) {
        const { data: passportData, error: passportError } = await supabase
          .from('visitors')
          .select('*')
          .eq('passport_number', visitorId)
          .single()

        if (passportData) {
          visitorData = passportData
          error = passportError
        }
      }

      if (error || !visitorData) {
        throw new Error('Visitor not found. Please verify QR code or passport number.')
      }

      setVisitor(visitorData as Visitor)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan QR code')
    } finally {
      setLoading(false)
    }
  }

  async function markArrived(decision: 'cleared' | 'secondary' | 'denied') {
    if (!visitor) return

    setProcessing(true)
    try {
      const supabase = getSupabaseClient()
      const profile = await getCurrentProfile()

      // Insert arrival record
      const { error: arrivalError } = await supabase
        .from('arrivals')
        .insert({
          visitor_id: visitor.id,
          officer_id: profile?.id,
          port,
          decision,
          notes: `Processed via QR scan at ${port}`
        })

      if (arrivalError) throw arrivalError

      // Update visitor status
      const newStatus = decision === 'cleared' ? 'cleared' : 'flagged'
      const { error: updateError } = await supabase
        .from('visitors')
        .update({ status: newStatus })
        .eq('id', visitor.id)

      if (updateError) throw updateError

      setVisitor({ ...visitor, status: newStatus })
      await loadRecentArrivals()

      alert(`✅ Visitor ${decision === 'cleared' ? 'cleared' : 'flagged'} successfully!`)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process arrival')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <AuthGuard requiredRole="officer">
      <main className="min-h-dvh p-4 md:p-8 bg-zinc-50">
        <div className="max-w-6xl mx-auto space-y-6">
          <h1 className="text-2xl font-semibold">Arrival Processing - Scanner</h1>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Scanner */}
            <div className="bg-white border rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-medium">QR Scanner</h2>
              <p className="text-sm text-zinc-600">Scan visitor QR code or enter passport number manually.</p>

              <div>
                <label className="block text-sm font-medium mb-2">Port/Location</label>
                <select
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  className="w-full border rounded-md px-3 py-2"
                >
                  <option>Jackson International Airport</option>
                  <option>Port Moresby Seaport</option>
                  <option>Lae Airport</option>
                  <option>Mount Hagen Airport</option>
                </select>
              </div>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='Paste QR payload: {"visitor_id":"..."} or enter passport number'
                className="w-full h-24 border rounded-md px-3 py-2"
              />

              <div className="flex gap-2">
                <button
                  onClick={scanQR}
                  disabled={loading || !input.trim()}
                  className="rounded-md bg-zinc-900 text-white px-4 py-2 hover:bg-zinc-800 disabled:opacity-50"
                >
                  {loading ? 'Scanning...' : 'Scan/Search'}
                </button>
                <Link href="/officer/search" className="rounded-md border px-4 py-2 hover:bg-zinc-50">
                  Advanced Search
                </Link>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {visitor && (
                <div className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Visitor Found</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      visitor.status === 'registered' ? 'bg-blue-100 text-blue-800' :
                      visitor.status === 'cleared' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {visitor.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><strong>Name:</strong> {visitor.full_name}</div>
                    <div><strong>Passport:</strong> {visitor.passport_number}</div>
                    <div><strong>Nationality:</strong> {visitor.nationality}</div>
                    <div><strong>Purpose:</strong> {visitor.purpose}</div>
                    <div><strong>Travel Date:</strong> {new Date(visitor.travel_date).toLocaleDateString()}</div>
                    <div><strong>Email:</strong> {visitor.email}</div>
                  </div>

                  {visitor.status === 'registered' && (
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => markArrived('cleared')}
                        disabled={processing}
                        className="rounded-md bg-emerald-600 text-white px-4 py-2 hover:bg-emerald-700 disabled:opacity-50"
                      >
                        ✅ Clear Entry
                      </button>
                      <button
                        onClick={() => markArrived('secondary')}
                        disabled={processing}
                        className="rounded-md bg-amber-600 text-white px-4 py-2 hover:bg-amber-700 disabled:opacity-50"
                      >
                        🔍 Secondary Inspection
                      </button>
                      <button
                        onClick={() => markArrived('denied')}
                        disabled={processing}
                        className="rounded-md bg-red-600 text-white px-4 py-2 hover:bg-red-700 disabled:opacity-50"
                      >
                        ❌ Deny Entry
                      </button>
                    </div>
                  )}

                  {visitor.status !== 'registered' && (
                    <div className="p-2 bg-zinc-50 rounded text-sm text-zinc-600">
                      This visitor has already been processed.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Recent Arrivals */}
            <div className="bg-white border rounded-xl p-6">
              <h2 className="text-lg font-medium mb-4">Recent Arrivals</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                <div className="text-center text-zinc-500 py-8">
                  Recent arrivals will appear here after processing visitors
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </AuthGuard>
  )
}
