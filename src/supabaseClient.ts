import { createClient } from '@supabase/supabase-js'

// @ts-ignore
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://onwgroflzdlxnpikiiqo.supabase.co'
// @ts-ignore
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_tYY5gKsDf6kycGvCUquTPQ_XYRmh4eG'

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL and Anon Key must be provided in environment variables.')
}

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
)
