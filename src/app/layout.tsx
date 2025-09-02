import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PNG Visitor Arrival System',
  description: 'Papua New Guinea Visitor Arrival System — Pre-arrival registration, processing, and analytics',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-zinc-50 text-zinc-900">
        <div className="min-h-dvh grid grid-rows-[auto_1fr_auto]">
          <header className="border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
            <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded bg-amber-600" aria-hidden />
                <div className="font-semibold tracking-tight">PNG Visitor Arrival</div>
              </div>
              <nav className="hidden sm:flex items-center gap-4 text-sm">
                <a href="/register" className="hover:text-amber-700">Register</a>
                <a href="/my/qr" className="hover:text-amber-700">My QR</a>
                <a href="/officer/scan" className="hover:text-amber-700">Scanner</a>
                <a href="/admin/dashboard" className="hover:text-amber-700">Admin</a>
                <a href="/(auth)/login" className="rounded-md border px-3 py-1.5 hover:bg-zinc-50">Sign In</a>
              </nav>
            </div>
          </header>

          <main>{children}</main>

          <footer className="border-t bg-white">
            <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-zinc-600 flex flex-col sm:flex-row justify-between gap-3">
              <div>Tourism Promotion Authority of Papua New Guinea</div>
              <a href="https://papuanewguinea.travel/corporate-site/" target="_blank" rel="noopener noreferrer" className="text-amber-700 hover:underline">PNG 50th Anniversary — Learn more</a>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
