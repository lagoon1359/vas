'use client'

import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-dvh flex items-center justify-center p-6 bg-gradient-to-b from-zinc-50 to-zinc-100">
      <div className="w-full max-w-6xl grid gap-6">
        <header className="text-center">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-zinc-900">Papua New Guinea Visitor Arrival System</h1>
          <p className="text-zinc-600 mt-2">Pre-arrival registration, arrival processing, and real-time analytics</p>
        </header>
        <section className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 grid md:grid-cols-3 gap-4">
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="font-medium text-zinc-900">Visitor</h2>
              <p className="text-sm text-zinc-600 mt-1">Register before travel and get a QR code confirmation.</p>
              <div className="mt-4 flex gap-2">
                <Link href="/register" className="inline-flex items-center justify-center rounded-lg bg-zinc-900 text-white px-4 py-2 text-sm hover:bg-zinc-800">Start Registration</Link>
                <Link href="/my/qr" className="inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm">View QR</Link>
              </div>
            </div>
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="font-medium text-zinc-900">Officer</h2>
              <p className="text-sm text-zinc-600 mt-1">Scan visitor QR and complete arrival processing.</p>
              <div className="mt-4 flex gap-2">
                <Link href="/officer/scan" className="inline-flex items-center justify-center rounded-lg bg-zinc-900 text-white px-4 py-2 text-sm hover:bg-zinc-800">Open Scanner</Link>
                <Link href="/officer/search" className="inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm">Search</Link>
              </div>
            </div>
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="font-medium text-zinc-900">Admin</h2>
              <p className="text-sm text-zinc-600 mt-1">Monitor arrivals and export reports.</p>
              <div className="mt-4 flex gap-2">
                <Link href="/admin/dashboard" className="inline-flex items-center justify-center rounded-lg bg-zinc-900 text-white px-4 py-2 text-sm hover:bg-zinc-800">Analytics</Link>
                <Link href="/admin/roles" className="inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm">Roles</Link>
              </div>
            </div>
          </div>
          <aside className="rounded-2xl border bg-white overflow-hidden shadow-sm">
            <div className="p-5 border-b">
              <h3 className="font-medium">Tourism Spotlight</h3>
              <p className="text-sm text-zinc-600">Celebrating 50 Years of Independence</p>
            </div>
            <div className="aspect-[4/3] bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center p-4">
              <img
                src="https://papuanewguinea.travel/wp-content/uploads/2025/05/50th-Anniversary-Logo_JW.png"
                alt="PNG 50th Anniversary Official Logo"
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <div className="p-5">
              <a href="https://papuanewguinea.travel/corporate-site/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-lg bg-amber-600 text-white px-4 py-2 text-sm hover:bg-amber-700 w-full">Explore PNG Tourism</a>
            </div>
          </aside>
        </section>
      </div>
    </main>
  )
}
