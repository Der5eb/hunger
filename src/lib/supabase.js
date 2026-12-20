import { createClient } from '@supabase/supabase-js'

// Muss vor createClient stehen: supabase-js leert den Hash nach dem Auslesen.
export const isPasswordRecovery = window.location.hash.includes('type=recovery')

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
