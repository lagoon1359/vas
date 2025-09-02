import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let supabaseSingleton: SupabaseClient | null = null

export function getSupabaseClient() {
  if (typeof window === 'undefined') {
    throw new Error('Supabase client should only be used in the browser in this prototype')
  }
  if (!supabaseSingleton) {
    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '') as string
    const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '') as string
    if (!supabaseUrl || !supabaseAnonKey) {
      console.warn('Missing Supabase env. Using dummy values; auth will not work until configured.')
    }
    supabaseSingleton = createClient(supabaseUrl || 'http://localhost:54321', supabaseAnonKey || 'anon-key')
  }
  return supabaseSingleton
}
