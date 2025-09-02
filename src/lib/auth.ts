import { getSupabaseClient } from './supabaseClient'

export type UserRole = 'visitor' | 'officer' | 'admin'

export interface Profile {
  id: string
  email: string
  role: UserRole
  full_name: string
  created_at: string
}

export async function getCurrentUser() {
  try {
    const supabase = getSupabaseClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user) return null
    return user
  } catch {
    return null
  }
}

export async function getCurrentProfile(): Promise<Profile | null> {
  try {
    const user = await getCurrentUser()
    if (!user) return null

    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error || !data) return null
    return data as Profile
  } catch {
    return null
  }
}

export async function createOrUpdateProfile(user: { id: string; email?: string; user_metadata?: { full_name?: string } }): Promise<Profile | null> {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        email: user.email || '',
        role: 'visitor', // default role
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
      })
      .select()
      .single()

    if (error) return null
    return data as Profile
  } catch {
    return null
  }
}

export async function updateUserRole(userId: string, newRole: UserRole): Promise<boolean> {
  try {
    const supabase = getSupabaseClient()
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId)

    return !error
  } catch {
    return false
  }
}

export async function signOut() {
  try {
    const supabase = getSupabaseClient()
    await supabase.auth.signOut()
    window.location.href = '/'
  } catch {
    // ignore
  }
}
