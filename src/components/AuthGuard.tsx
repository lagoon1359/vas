'use client'
import { useEffect, useState } from 'react'
import { getCurrentProfile, type UserRole } from '@/lib/auth'
import { useRouter } from 'next/navigation'

interface AuthGuardProps {
  children: React.ReactNode
  requiredRole?: UserRole
  fallbackPath?: string
}

export default function AuthGuard({ children, requiredRole, fallbackPath = '/(auth)/login' }: AuthGuardProps) {
  const [loading, setLoading] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function checkAuth() {
      try {
        const profile = await getCurrentProfile()

        if (!profile) {
          router.push(fallbackPath)
          return
        }

        if (requiredRole && profile.role !== requiredRole) {
          router.push('/')
          return
        }

        setAuthorized(true)
      } catch {
        router.push(fallbackPath)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [requiredRole, fallbackPath, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto"></div>
          <p className="mt-2 text-sm text-zinc-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!authorized) {
    return null
  }

  return <>{children}</>
}
