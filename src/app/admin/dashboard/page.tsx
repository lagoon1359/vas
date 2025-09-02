'use client'
import { useState, useEffect } from 'react'
import { getSupabaseClient } from '@/lib/supabaseClient'
import AuthGuard from '@/components/AuthGuard'
import Link from 'next/link'

interface Analytics {
  totalVisitors: number
  todayArrivals: number
  commonPurpose: string
  avgStay: number
  dailyStats: Array<{ day: string; arrivals: number }>
}

interface Visitor {
  id: string
  full_name: string
  passport_number: string
  nationality: string
  purpose: string
  status: string
  travel_date: string
  created_at: string
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({
    status: '',
    purpose: '',
    nationality: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const supabase = getSupabaseClient()

      // Load analytics
      const [visitorsRes, arrivalsRes, dailyRes] = await Promise.all([
        supabase.from('visitors').select('*'),
        supabase.from('arrivals').select('*').gte('created_at', new Date().toISOString().split('T')[0]),
        supabase.from('daily_arrivals').select('*').limit(30)
      ])

      const allVisitors = visitorsRes.data || []
      const todayArrivals = arrivalsRes.data?.length || 0
      const dailyStats = dailyRes.data || []

      // Calculate analytics
      const purposeCounts = allVisitors.reduce((acc, v) => {
        acc[v.purpose] = (acc[v.purpose] || 0) + 1
        return acc
      }, {} as Record<string, number>)

      const commonPurpose = Object.entries(purposeCounts)
        .sort(([,a], [,b]) => (b as number) - (a as number))[0]?.[0] || 'Tourism'

      setAnalytics({
        totalVisitors: allVisitors.length,
        todayArrivals,
        commonPurpose,
        avgStay: 7, // Mock calculation
        dailyStats: dailyStats.map(d => ({
          day: new Date(d.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          arrivals: d.arrivals
        }))
      })

      setVisitors(allVisitors)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  function exportCSV() {
    if (visitors.length === 0) return

    const headers = ['Name', 'Passport', 'Nationality', 'Purpose', 'Status', 'Travel Date', 'Registration Date']
    const rows = visitors.map(v => [
      v.full_name,
      v.passport_number,
      v.nationality,
      v.purpose,
      v.status,
      new Date(v.travel_date).toLocaleDateString(),
      new Date(v.created_at).toLocaleDateString()
    ])

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `visitors-export-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  function exportPDF() {
    window.print()
  }

  const filteredVisitors = visitors.filter(v => {
    return (!filter.status || v.status === filter.status) &&
           (!filter.purpose || v.purpose === filter.purpose) &&
           (!filter.nationality || v.nationality.toLowerCase().includes(filter.nationality.toLowerCase()))
  })

  if (loading) {
    return (
      <AuthGuard requiredRole="admin">
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto"></div>
            <p className="mt-2 text-sm text-zinc-600">Loading analytics...</p>
          </div>
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard requiredRole="admin">
      <main className="min-h-dvh p-4 md:p-8 bg-zinc-50">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold">Analytics Dashboard</h1>
            <div className="flex gap-2">
              <button onClick={exportCSV} className="rounded-md bg-emerald-600 text-white px-4 py-2 hover:bg-emerald-700">
                📊 Export CSV
              </button>
              <button onClick={exportPDF} className="rounded-md bg-blue-600 text-white px-4 py-2 hover:bg-blue-700">
                📄 Print Report
              </button>
            </div>
          </div>

          {/* KPIs */}
          <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border bg-white p-5">
              <div className="text-sm text-zinc-600">Total Registrations</div>
              <div className="mt-2 text-3xl font-semibold">{analytics?.totalVisitors || 0}</div>
            </div>
            <div className="rounded-xl border bg-white p-5">
              <div className="text-sm text-zinc-600">Today's Arrivals</div>
              <div className="mt-2 text-3xl font-semibold">{analytics?.todayArrivals || 0}</div>
            </div>
            <div className="rounded-xl border bg-white p-5">
              <div className="text-sm text-zinc-600">Common Purpose</div>
              <div className="mt-2 text-3xl font-semibold">{analytics?.commonPurpose || 'Tourism'}</div>
            </div>
            <div className="rounded-xl border bg-white p-5">
              <div className="text-sm text-zinc-600">Avg Stay (days)</div>
              <div className="mt-2 text-3xl font-semibold">{analytics?.avgStay || 7}</div>
            </div>
          </section>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Daily Arrivals Chart */}
            <div className="lg:col-span-2 rounded-xl border bg-white p-6">
              <h2 className="text-lg font-medium mb-4">Daily Arrivals (Last 30 Days)</h2>
              <div className="h-64 flex items-end justify-between gap-1">
                {analytics?.dailyStats.slice(-14).map((stat, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full bg-amber-500 rounded-t min-h-[4px]"
                      style={{ height: `${Math.max(10, (stat.arrivals / 20) * 200)}px` }}
                      title={`${stat.day}: ${stat.arrivals} arrivals`}
                    />
                    <div className="text-xs text-zinc-500 mt-2 transform -rotate-45 origin-left">
                      {stat.day}
                    </div>
                  </div>
                )) || []}
              </div>
            </div>

            {/* Tourism Spotlight */}
            <div className="rounded-xl border bg-white overflow-hidden">
              <div className="p-4 border-b bg-amber-50">
                <h3 className="font-medium text-amber-900">🌴 Tourism Spotlight</h3>
                <p className="text-sm text-amber-800">PNG 50th Anniversary</p>
              </div>
              <div className="aspect-square bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center p-4">
                <img
                  src="https://papuanewguinea.travel/wp-content/uploads/2025/05/50th-Anniversary-Logo_JW.png"
                  alt="PNG 50th Anniversary Official Logo"
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div className="p-4">
                <a href="https://papuanewguinea.travel/corporate-site/" target="_blank" rel="noopener noreferrer"
                   className="block w-full text-center rounded-md bg-amber-600 text-white py-2 hover:bg-amber-700">
                  Explore PNG Tourism
                </a>
              </div>
            </div>
          </div>

          {/* Visitor Explorer */}
          <section className="rounded-xl border bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">Visitor Explorer</h2>
              <div className="text-sm text-zinc-600">{filteredVisitors.length} of {visitors.length} visitors</div>
            </div>

            {/* Filters */}
            <div className="grid sm:grid-cols-3 gap-3 mb-6">
              <select
                value={filter.status}
                onChange={(e) => setFilter({...filter, status: e.target.value})}
                className="border rounded-md px-3 py-2"
              >
                <option value="">All Statuses</option>
                <option value="registered">Registered</option>
                <option value="cleared">Cleared</option>
                <option value="flagged">Flagged</option>
              </select>

              <select
                value={filter.purpose}
                onChange={(e) => setFilter({...filter, purpose: e.target.value})}
                className="border rounded-md px-3 py-2"
              >
                <option value="">All Purposes</option>
                <option value="Tourism">Tourism</option>
                <option value="Business">Business</option>
                <option value="Transit">Transit</option>
                <option value="Family">Family</option>
                <option value="Other">Other</option>
              </select>

              <input
                type="text"
                placeholder="Filter by nationality..."
                value={filter.nationality}
                onChange={(e) => setFilter({...filter, nationality: e.target.value})}
                className="border rounded-md px-3 py-2"
              />
            </div>

            {/* Visitor Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 font-medium">Name</th>
                    <th className="text-left py-3 font-medium">Passport</th>
                    <th className="text-left py-3 font-medium">Nationality</th>
                    <th className="text-left py-3 font-medium">Purpose</th>
                    <th className="text-left py-3 font-medium">Status</th>
                    <th className="text-left py-3 font-medium">Travel Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVisitors.slice(0, 50).map((visitor) => (
                    <tr key={visitor.id} className="border-b hover:bg-zinc-50">
                      <td className="py-3">{visitor.full_name}</td>
                      <td className="py-3 font-mono text-xs">{visitor.passport_number}</td>
                      <td className="py-3">{visitor.nationality}</td>
                      <td className="py-3">{visitor.purpose}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          visitor.status === 'registered' ? 'bg-blue-100 text-blue-800' :
                          visitor.status === 'cleared' ? 'bg-emerald-100 text-emerald-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {visitor.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3">{new Date(visitor.travel_date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {filteredVisitors.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-zinc-500">
                        No visitors found matching the filters
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </AuthGuard>
  )
}
