import { createClient } from '@supabase/supabase-js'

// Public client — safe for browser
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Admin client — server only, never import in client components
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export type Guest = {
  id: string
  name: string
  status: 'yes' | 'no' | 'pending'
  seeded: boolean
  added_by_form: boolean
  created_at: string
  updated_at: string
}
