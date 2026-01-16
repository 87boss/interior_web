import { createClient } from '@supabase/supabase-js'

// Use only in server-side code (API routes, server actions)
export function getSupabaseAdmin() {
  // Read process.env dynamically inside the function to ensure they are loaded
  const SUPABASE_URL = process.env.SUPABASE_URL || ''
  const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

  if (!SUPABASE_URL) {
    throw new Error('Missing env.SUPABASE_URL');
  }
  if (!SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Missing env.SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

