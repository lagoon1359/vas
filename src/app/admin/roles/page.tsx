'use client'
import { useState, useEffect } from 'react'
import { getSupabaseClient } from '@/lib/supabaseClient'
import { updateUserRole, type UserRole } from '@/lib/auth'
import AuthGuard from '@/components/AuthGuard'

interface Profile {
  id: string
  email: string
  role: UserRole
  full_name: string
  created_at: string
}

export default function RoleManagementPage() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    loadProfiles()
  }, [])

  async function loadProfiles() {
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setProfiles(data || [])
    } catch (error) {
      console.error('Failed to load profiles:', error)
    } finally {
      setLoading(false)
    }
  }

  async function changeRole(userId: string, newRole: UserRole) {
    setUpdating(userId)
    try {
      const success = await updateUserRole(userId, newRole)
      if (success) {
        setProfiles(profiles.map(p =>
          p.id === userId ? { ...p, role: newRole } : p
        ))
        alert(`Role updated to ${newRole}`)
      } else {
        alert('Failed to update role')
      }
    } catch (error) {
      console.error('Failed to update role:', error)
      alert('Failed to update role')
    } finally {
      setUpdating(null)
    }
  }

  if (loading) {
    return (
      <AuthGuard requiredRole="admin">
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto"></div>
        </div>
      </AuthGuard>
    )
  }

  return (
    <AuthGuard requiredRole="admin">
      <main className="min-h-dvh p-4 md:p-8 bg-zinc-50">
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-2xl font-semibold">Role Management</h1>

          <div className="bg-white border rounded-xl p-6">
            <h2 className="text-lg font-medium mb-4">User Profiles ({profiles.length})</h2>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 font-medium">User</th>
                    <th className="text-left py-3 font-medium">Email</th>
                    <th className="text-left py-3 font-medium">Role</th>
                    <th className="text-left py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((profile) => (
                    <tr key={profile.id} className="border-b hover:bg-zinc-50">
                      <td className="py-3 font-medium">{profile.full_name}</td>
                      <td className="py-3">{profile.email}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          profile.role === 'admin' ? 'bg-red-100 text-red-800' :
                          profile.role === 'officer' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {profile.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          {(['visitor', 'officer', 'admin'] as UserRole[]).map((role) => (
                            <button
                              key={role}
                              onClick={() => changeRole(profile.id, role)}
                              disabled={updating === profile.id || profile.role === role}
                              className={`px-2 py-1 text-xs rounded ${
                                profile.role === role
                                  ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                                  : 'bg-zinc-100 hover:bg-zinc-200'
                              }`}
                            >
                              {role}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </AuthGuard>
  )
}
