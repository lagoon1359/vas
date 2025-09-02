'use client'
import { useState } from 'react'
import { getSupabaseClient } from '@/lib/supabaseClient'
import { createOrUpdateProfile } from '@/lib/auth'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })

      if (error) throw error

      if (data.user) {
        // Create or update profile
        await createOrUpdateProfile(data.user)
        router.push('/')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  async function handleSignUp() {
    if (!email || !password) {
      setError('Please enter email and password')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: email.split('@')[0]
          }
        }
      })

      if (error) throw error

      if (data.user) {
        await createOrUpdateProfile(data.user)
        alert('Account created! Please check your email for verification.')
        router.push('/')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-dvh flex items-center justify-center p-6 bg-zinc-50">
      <div className="w-full max-w-sm bg-white border rounded-xl p-6 space-y-4">
        <div className="text-center mb-6">
          <div className="h-12 w-12 bg-amber-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-white text-xl">🇵🇬</span>
          </div>
          <h1 className="text-xl font-semibold">PNG Visitor System</h1>
          <p className="text-sm text-zinc-600">Sign in to access your account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              className="w-full border rounded-md px-3 py-2"
              placeholder="Enter your email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              className="w-full border rounded-md px-3 py-2"
              placeholder="Enter your password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-md bg-zinc-900 text-white py-2 hover:bg-zinc-800 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <button
              type="button"
              onClick={handleSignUp}
              disabled={loading}
              className="flex-1 rounded-md border border-zinc-300 py-2 hover:bg-zinc-50 disabled:opacity-50"
            >
              Sign Up
            </button>
          </div>
        </form>

        <div className="border-t pt-4 text-center text-sm text-zinc-600">
          <p>Demo accounts:</p>
          <p className="text-xs mt-1">
            Admin: admin@test.com / admin123<br/>
            Officer: officer@test.com / officer123<br/>
            Any email for Visitor role
          </p>
        </div>
      </div>
    </main>
  )
}
